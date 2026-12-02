import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {HomeStackScreenProps} from '../../app/navigation/types';
import {useGetRecipesQuery} from './recipesApi';
import {RecipeCard} from './RecipeCard';
import {colors, radius, spacing, typography, MIN_TOUCH_TARGET} from '../../shared/theme';

export function HomeScreen({navigation}: HomeStackScreenProps<'HomeList'>) {
  const {data, isLoading, isError, refetch} = useGetRecipesQuery({
    limit: 10,
    skip: 0,
  });

  const recipes = data?.recipes || [];

  const renderRecipeCard = ({item}: {item: any}) => (
    <RecipeCard recipe={item} onPress={recipeId => navigation.navigate('Details', {recipeId})} />
  );

  const renderListHeader = () => (
    <View style={styles.listHeader}>
      <Text style={styles.greeting}>Curated Sri Lankan & World Flavours</Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading recipes...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.centerContainer}>
        <Feather name="alert-circle" size={48} color={colors.error} />
        <Text style={styles.errorTitle}>Failed to load recipes</Text>
        <Text style={styles.errorMessage}>Please check your connection and try again.</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => refetch()}
          activeOpacity={0.7}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (recipes.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Feather name="inbox" size={48} color={colors.textSecondary} />
        <Text style={styles.emptyTitle}>No recipes found</Text>
        <Text style={styles.emptyMessage}>Check back later for delicious recipes.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={recipes}
      renderItem={renderRecipeCard}
      keyExtractor={item => item.id.toString()}
      ListHeaderComponent={renderListHeader}
      contentContainerStyle={styles.listContent}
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
});