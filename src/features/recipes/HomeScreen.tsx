import React, {useState, useCallback, useMemo, useRef, useEffect} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {HomeStackScreenProps} from '../../app/navigation/types';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {selectUser} from '../auth/authSlice';
import {toggleFavourite} from '../favourites/favouritesSlice';
import {useGetRecipesQuery} from './recipesApi';
import {RecipeCard} from './RecipeCard';
import type {Recipe} from './types';
import {radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';

const PAGE_SIZE = 10;

export function HomeScreen({navigation}: HomeStackScreenProps<'HomeList'>) {
  const [skip, setSkip] = useState(0);
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pendingRefreshRef = useRef(false);

  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const favourites = useAppSelector(state => state.favourites.items);
  const {colors: themeColors} = useTheme();

  const {data, isLoading, isError, isFetching, refetch} = useGetRecipesQuery({
    limit: PAGE_SIZE,
    skip,
  });

  const total = data?.total ?? 0;

  const favouriteIds = useMemo(
    () => new Set(favourites.map(item => item.id)),
    [favourites],
  );

  const deduplicatedRecipes = useMemo(() => {
    const seen = new Set<number>();
    const result: Recipe[] = [];
    for (const recipe of allRecipes) {
      if (!seen.has(recipe.id)) {
        seen.add(recipe.id);
        result.push(recipe);
      }
    }
    return result;
  }, [allRecipes]);

  useEffect(() => {
    if (!data || data.skip !== skip) {
      return;
    }
    const recipes = data.recipes ?? [];
    if (skip === 0) {
      setAllRecipes(recipes);
    } else if (recipes.length > 0) {
      setAllRecipes(prev => {
        const seen = new Set(prev.map(item => item.id));
        const next = recipes.filter(item => !seen.has(item.id));
        return next.length > 0 ? [...prev, ...next] : prev;
      });
    }
  }, [data, skip]);

  useEffect(() => {
    if (skip === 0 && pendingRefreshRef.current) {
      pendingRefreshRef.current = false;
      refetch().finally(() => {
        setIsRefreshing(false);
      });
    }
  }, [skip, refetch]);

  const handleLoadMore = useCallback(() => {
    if (!isFetching && !isError && deduplicatedRecipes.length < total) {
      setSkip(prev => prev + PAGE_SIZE);
    }
  }, [isFetching, isError, deduplicatedRecipes.length, total]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    if (skip === 0) {
      try {
        await refetch();
      } finally {
        setIsRefreshing(false);
      }
    } else {
      pendingRefreshRef.current = true;
      setSkip(0);
    }
  }, [skip, refetch]);

  const handleToggleFavourite = useCallback(
    (recipe: Recipe) => {
      dispatch(toggleFavourite(recipe));
    },
    [dispatch],
  );

  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`
    : user?.username || 'Chef';

  const renderRecipeCard = useCallback(
    ({item}: {item: Recipe}) => (
      <RecipeCard
        recipe={item}
        onPress={recipeId => navigation.navigate('Details', {recipeId})}
        isFavourite={favouriteIds.has(item.id)}
        onToggleFavourite={handleToggleFavourite}
      />
    ),
    [navigation, favouriteIds, handleToggleFavourite],
  );

  const renderListHeader = () => (
    <View style={styles.listHeader}>
      <View
        style={[
          styles.welcomeBanner,
          {
            backgroundColor: themeColors.surface,
            borderColor: themeColors.border,
          },
        ]}>
        <View style={styles.welcomeTopRow}>
          <View style={[styles.welcomePill, {backgroundColor: themeColors.badgeBg}]}>
            <Feather name="compass" size={13} color={themeColors.primary} />
            <Text style={[styles.welcomePillText, {color: themeColors.primary}]}>
              Welcome back, {displayName}
            </Text>
          </View>
          {total > 0 && (
            <Text style={[styles.countText, {color: themeColors.textSecondary}]}>
              {deduplicatedRecipes.length} / {total}
            </Text>
          )}
        </View>
        <Text style={[styles.greeting, {color: themeColors.textPrimary}]}>
          Curated Sri Lankan & World Flavours
        </Text>
        <Text style={[styles.greetingSub, {color: themeColors.textSecondary}]}>
          Tap a dish for full ingredients & steps, or tap the heart to save
        </Text>
      </View>
    </View>
  );

  const renderListFooter = () => {
    if (isError && skip > 0) {
      return (
        <View style={styles.footerErrorContainer}>
          <Text style={[styles.footerText, {color: themeColors.error}]}>
            Couldn't load more recipes.
          </Text>
          <TouchableOpacity
            style={[styles.footerRetryButton, {backgroundColor: themeColors.primary}]}
            onPress={() => refetch()}
            activeOpacity={0.8}
            accessibilityRole="button">
            <Feather name="refresh-cw" size={14} color={themeColors.onPrimary} />
            <Text style={[styles.footerRetryText, {color: themeColors.onPrimary}]}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (isFetching && skip > 0) {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator size="small" color={themeColors.primary} />
          <Text style={[styles.loadingMoreText, {color: themeColors.textSecondary}]}>
            Loading more recipes...
          </Text>
        </View>
      );
    }

    if (total > 0 && deduplicatedRecipes.length >= total) {
      return (
        <View style={styles.footerContainer}>
          <Feather name="check-circle" size={16} color={themeColors.primary} />
          <Text style={[styles.footerText, {color: themeColors.textSecondary}]}>
            You've reached the end of the menu
          </Text>
        </View>
      );
    }

    return null;
  };

  if (isLoading && allRecipes.length === 0) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <ActivityIndicator size="large" color={themeColors.primary} />
        <Text style={[styles.loadingText, {color: themeColors.textSecondary}]}>
          Loading delicious recipes...
        </Text>
      </View>
    );
  }

  if (isError && allRecipes.length === 0) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <View style={[styles.stateIconCircle, {backgroundColor: `${themeColors.error}15`}]}>
          <Feather name="alert-circle" size={40} color={themeColors.error} />
        </View>
        <Text style={[styles.errorTitle, {color: themeColors.textPrimary}]}>
          Failed to load recipes
        </Text>
        <Text style={[styles.errorMessage, {color: themeColors.textSecondary}]}>
          Please check your connection and try again.
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, {backgroundColor: themeColors.primary}]}
          onPress={() => refetch()}
          activeOpacity={0.8}
          accessibilityRole="button">
          <Feather name="refresh-cw" size={16} color={themeColors.onPrimary} />
          <Text style={[styles.retryButtonText, {color: themeColors.onPrimary}]}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (deduplicatedRecipes.length === 0 && !isLoading && !isFetching && !isRefreshing) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <View style={[styles.stateIconCircle, {backgroundColor: themeColors.badgeNeutralBg}]}>
          <Feather name="inbox" size={40} color={themeColors.textSecondary} />
        </View>
        <Text style={[styles.emptyTitle, {color: themeColors.textPrimary}]}>No recipes found</Text>
        <Text style={[styles.emptyMessage, {color: themeColors.textSecondary}]}>
          Check back later or refresh to load the latest dishes.
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, {backgroundColor: themeColors.primary}]}
          onPress={handleRefresh}
          activeOpacity={0.8}
          accessibilityRole="button">
          <Feather name="refresh-cw" size={16} color={themeColors.onPrimary} />
          <Text style={[styles.retryButtonText, {color: themeColors.onPrimary}]}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      style={[styles.list, {backgroundColor: themeColors.background}]}
      data={deduplicatedRecipes}
      renderItem={renderRecipeCard}
      keyExtractor={item => item.id.toString()}
      ListHeaderComponent={renderListHeader}
      ListFooterComponent={renderListFooter}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.4}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          colors={[themeColors.primary]}
          tintColor={themeColors.primary}
        />
      }
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  stateIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...typography.body,
    marginTop: spacing.md,
  },
  errorTitle: {
    ...typography.heading,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  errorMessage: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retryButton: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryButtonText: {
    ...typography.body,
    fontWeight: '600',
  },
  emptyTitle: {
    ...typography.heading,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  emptyMessage: {
    ...typography.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  listHeader: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  welcomeBanner: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.xs,
  },
  welcomeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 2,
  },
  welcomePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    flexShrink: 1,
  },
  welcomePillText: {
    ...typography.caption,
    fontWeight: '700',
    flexShrink: 1,
  },
  countText: {
    ...typography.caption,
    fontWeight: '600',
  },
  greeting: {
    ...typography.heading,
    fontSize: 20,
    fontWeight: '700',
  },
  greetingSub: {
    ...typography.caption,
    lineHeight: 18,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  footerErrorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  footerRetryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  footerRetryText: {
    ...typography.caption,
    fontWeight: '700',
  },
  loadingMoreText: {
    ...typography.caption,
  },
  footerText: {
    ...typography.caption,
  },
});