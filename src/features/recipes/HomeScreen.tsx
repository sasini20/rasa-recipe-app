import React, {useState, useCallback, useMemo} from 'react';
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
import {useGetRecipesQuery} from './recipesApi';
import {RecipeCard} from './RecipeCard';
import {colors, radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';

const PAGE_SIZE = 10;

export function HomeScreen({navigation}: HomeStackScreenProps<'HomeList'>) {
  const [skip, setSkip] = useState(0);
  const [allRecipes, setAllRecipes] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const {colors: themeColors} = useTheme();

  const {data, isLoading, isError, isFetching, refetch} = useGetRecipesQuery({
    limit: PAGE_SIZE,
    skip,
  });

  const total = data?.total || 0;

  const deduplicatedRecipes = useMemo(() => {
    const seen = new Set<number>();
    const result: any[] = [];
    for (const recipe of allRecipes) {
      if (!seen.has(recipe.id)) {
        seen.add(recipe.id);
        result.push(recipe);
      }
    }
    return result;
  }, [allRecipes]);

  const handleLoadMore = useCallback(() => {
    if (!isFetching && deduplicatedRecipes.length < total) {
      setSkip(prev => prev + PAGE_SIZE);
    }
  }, [isFetching, deduplicatedRecipes.length, total]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setSkip(0);
    setAllRecipes([]);
    await refetch();
    setIsRefreshing(false);
  }, [refetch]);

  React.useEffect(() => {
    const recipes = data?.recipes || [];
    if (recipes.length > 0) {
      if (skip === 0) {
        setAllRecipes(recipes);
      } else {
        setAllRecipes(prev => [...prev, ...recipes]);
      }
    }
  }, [data, skip]);

  const renderRecipeCard = ({item}: {item: any}) => (
    <RecipeCard recipe={item} onPress={recipeId => navigation.navigate('Details', {recipeId})} />
  );

  const renderListHeader = () => (
    <View style={styles.listHeader}>
      <Text style={[styles.greeting, {color: themeColors.textPrimary}]}>Curated Sri Lankan & World Flavours</Text>
    </View>
  );

  const renderListFooter = () => {
    if (deduplicatedRecipes.length >= total) {
      return (
        <View style={styles.footerContainer}>
          <Text style={[styles.footerText, {color: themeColors.textSecondary}]}>You've reached the end of the menu</Text>
        </View>
      );
    }
    if (isFetching) {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator size="small" color={themeColors.primary} />
          <Text style={[styles.loadingMoreText, {color: themeColors.textSecondary}]}>Loading more recipes...</Text>
        </View>
      );
    }
    return null;
  };

  if (isLoading && skip === 0) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <ActivityIndicator size="large" color={themeColors.primary} />
        <Text style={[styles.loadingText, {color: themeColors.textSecondary}]}>Loading recipes...</Text>
      </View>
    );
  }

  if (isError && skip === 0) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <Feather name="alert-circle" size={48} color={themeColors.error} />
        <Text style={[styles.errorTitle, {color: themeColors.textPrimary}]}>Failed to load recipes</Text>
        <Text style={[styles.errorMessage, {color: themeColors.textSecondary}]}>Please check your connection and try again.</Text>
        <TouchableOpacity
          style={[styles.retryButton, {backgroundColor: themeColors.primary}]}
          onPress={() => refetch()}
          activeOpacity={0.7}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (deduplicatedRecipes.length === 0 && !isLoading) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <Feather name="inbox" size={48} color={themeColors.textSecondary} />
        <Text style={[styles.emptyTitle, {color: themeColors.textPrimary}]}>No recipes found</Text>
        <Text style={[styles.emptyMessage, {color: themeColors.textSecondary}]}>Check back later for delicious recipes.</Text>
      </View>
    );
  }

  return (
    <FlatList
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
      contentContainerStyle={[styles.listContent, {backgroundColor: themeColors.background}]}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  errorTitle: {
    ...typography.heading,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  errorMessage: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryButtonText: {
    ...typography.body,
    color: colors.surface,
    fontWeight: '600',
  },
  emptyTitle: {
    ...typography.heading,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  emptyMessage: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  listHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  greeting: {
    ...typography.heading,
    color: colors.textPrimary,
  },
  listContent: {
    paddingBottom: spacing.lg,
    backgroundColor: colors.background,
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  loadingMoreText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});