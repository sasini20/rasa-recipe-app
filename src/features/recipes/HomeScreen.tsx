import React, {useState, useCallback, useMemo, useRef, useEffect} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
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

type RecipeFilter = 'All' | 'Sri Lankan' | 'Quick (< 30m)' | 'Top Rated';
const RECIPE_FILTERS: RecipeFilter[] = ['All', 'Sri Lankan', 'Quick (< 30m)', 'Top Rated'];

export function HomeScreen({navigation}: HomeStackScreenProps<'HomeList'>) {
  const [skip, setSkip] = useState(0);
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [activeFilter, setActiveFilter] = useState<RecipeFilter>('All');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pendingRefreshRef = useRef(false);
  const isRefreshingRef = useRef(false);
  const loadingSkipRef = useRef<number | null>(null);

  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const favourites = useAppSelector(state => state.favourites.items);
  const {colors: themeColors} = useTheme();

  const {data, isLoading, isError, isFetching, refetch} = useGetRecipesQuery({
    limit: PAGE_SIZE,
    skip,
  });

  const total = data?.total ?? 0;

  const favouriteIds = useMemo(() => new Set(favourites.map(item => item.id)), [favourites]);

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

  const visibleRecipes = useMemo(() => {
    switch (activeFilter) {
      case 'Sri Lankan':
        return deduplicatedRecipes.filter(
          recipe =>
            recipe.cuisine.toLowerCase().includes('sri lankan') ||
            recipe.tags.some(tag => tag.toLowerCase().includes('sri lankan')),
        );
      case 'Quick (< 30m)':
        return deduplicatedRecipes.filter(
          recipe => recipe.prepTimeMinutes + recipe.cookTimeMinutes < 30,
        );
      case 'Top Rated':
        return deduplicatedRecipes.filter(recipe => recipe.rating >= 4.5);
      default:
        return deduplicatedRecipes;
    }
  }, [activeFilter, deduplicatedRecipes]);

  useEffect(() => {
    if (!data || data.skip !== skip) {
      return;
    }
    if (skip === 0 && isRefreshingRef.current) {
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
    if (loadingSkipRef.current !== null && (!isFetching || loadingSkipRef.current !== skip)) {
      loadingSkipRef.current = null;
    }
  }, [isFetching, skip]);

  useEffect(() => {
    if (skip === 0 && pendingRefreshRef.current) {
      pendingRefreshRef.current = false;
      refetch()
        .then(result => {
          if (result.data?.skip === 0) {
            setAllRecipes(result.data.recipes);
          }
        })
        .finally(() => {
          isRefreshingRef.current = false;
          setIsRefreshing(false);
        });
    }
  }, [skip, refetch]);

  const handleLoadMore = useCallback(() => {
    if (
      !isRefreshingRef.current &&
      loadingSkipRef.current === null &&
      !isFetching &&
      !isError &&
      deduplicatedRecipes.length < total
    ) {
      const nextSkip = skip + PAGE_SIZE;
      loadingSkipRef.current = nextSkip;
      setSkip(nextSkip);
    }
  }, [skip, isFetching, isError, deduplicatedRecipes.length, total]);

  const handleRefresh = useCallback(async () => {
    if (isRefreshingRef.current) {
      return;
    }
    isRefreshingRef.current = true;
    loadingSkipRef.current = null;
    setIsRefreshing(true);
    if (skip === 0) {
      try {
        const result = await refetch();
        if (result.data?.skip === 0) {
          setAllRecipes(result.data.recipes);
        }
      } finally {
        isRefreshingRef.current = false;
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
        ]}
      >
        <View style={styles.welcomeTopRow}>
          <View style={[styles.welcomePill, {backgroundColor: themeColors.badgeBg}]}>
            <Feather name="compass" size={13} color={themeColors.primary} />
            <Text style={[styles.welcomePillText, {color: themeColors.primary}]} numberOfLines={1}>
              Welcome back, {displayName}
            </Text>
          </View>
          {total > 0 && (
            <Text style={[styles.countText, {color: themeColors.textSecondary}]}>
              {visibleRecipes.length} shown · {deduplicatedRecipes.length} loaded
            </Text>
          )}
        </View>
        <Text style={[styles.greeting, {color: themeColors.textPrimary}]}>
          Curated Sri Lankan & World Flavours
        </Text>
        <Text style={[styles.greetingSub, {color: themeColors.textSecondary}]} numberOfLines={1}>
          Tap a dish for full details, or tap the heart to save
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterList}
        style={styles.filterScroll}
      >
        {RECIPE_FILTERS.map(filter => {
          const selected = activeFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                {
                  backgroundColor: selected ? themeColors.primary : themeColors.surface,
                  borderColor: selected ? themeColors.primary : themeColors.border,
                },
              ]}
              onPress={() => setActiveFilter(filter)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Filter recipes: ${filter}`}
              accessibilityState={{selected}}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color: selected ? themeColors.onPrimary : themeColors.textSecondary,
                  },
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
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
            accessibilityRole="button"
            accessibilityLabel="Retry loading more recipes"
          >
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
      <View style={[styles.skeletonScreen, {backgroundColor: themeColors.background}]}>
        <SkeletonRecipeCard />
        <SkeletonRecipeCard />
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
          accessibilityRole="button"
          accessibilityLabel="Retry loading recipes"
        >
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
          accessibilityRole="button"
          accessibilityLabel="Refresh recipes"
        >
          <Feather name="refresh-cw" size={16} color={themeColors.onPrimary} />
          <Text style={[styles.retryButtonText, {color: themeColors.onPrimary}]}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      style={[styles.list, {backgroundColor: themeColors.background}]}
      data={visibleRecipes}
      renderItem={renderRecipeCard}
      keyExtractor={item => item.id.toString()}
      ListHeaderComponent={renderListHeader}
      ListFooterComponent={renderListFooter}
      ListEmptyComponent={
        <View style={styles.filteredEmpty}>
          <Text style={[styles.emptyMessage, {color: themeColors.textSecondary}]}>
            No recipes match this filter yet. Try another category.
          </Text>
        </View>
      }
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

function SkeletonRecipeCard() {
  const {colors: themeColors} = useTheme();
  return (
    <View
      style={[
        styles.skeletonCard,
        {
          backgroundColor: themeColors.surfaceElevated,
          borderColor: themeColors.border,
        },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.skeletonImage, {backgroundColor: themeColors.badgeNeutralBg}]} />
      <View style={styles.skeletonCopy}>
        <View
          style={[
            styles.skeletonLine,
            styles.skeletonTitle,
            {backgroundColor: themeColors.badgeNeutralBg},
          ]}
        />
        <View style={styles.skeletonPills}>
          <View style={[styles.skeletonPill, {backgroundColor: themeColors.badgeBg}]} />
          <View style={[styles.skeletonPill, {backgroundColor: themeColors.badgeNeutralBg}]} />
          <View style={[styles.skeletonPill, {backgroundColor: themeColors.badgeNeutralBg}]} />
        </View>
        <View
          style={[
            styles.skeletonLine,
            styles.skeletonMeta,
            {backgroundColor: themeColors.badgeNeutralBg},
          ]}
        />
      </View>
    </View>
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
  skeletonScreen: {
    flex: 1,
    padding: spacing.md,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  skeletonCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    padding: spacing.sm,
  },
  skeletonImage: {
    height: 184,
    borderRadius: radius.md,
  },
  skeletonCopy: {
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  skeletonLine: {
    height: 12,
    borderRadius: radius.sm,
  },
  skeletonTitle: {
    width: '72%',
    height: 18,
  },
  skeletonPills: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  skeletonPill: {
    width: 76,
    height: 24,
    borderRadius: radius.sm,
  },
  skeletonMeta: {
    width: '48%',
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  filteredEmpty: {
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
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
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  welcomeBanner: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  welcomeTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  filterScroll: {
    marginTop: spacing.md,
    marginHorizontal: -spacing.md,
  },
  filterList: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipText: {
    ...typography.caption,
    fontWeight: '700',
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
