import React from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {HomeStackScreenProps} from '../../app/navigation/types';
import {useGetRecipeByIdQuery} from './recipesApi';
import {colors, radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {toggleFavourite} from '../favourites/favouritesSlice';

export function DetailsScreen({route}: HomeStackScreenProps<'Details'>) {
  const {recipeId} = route.params;
  const {data: recipe, isLoading, isError, refetch} = useGetRecipeByIdQuery(recipeId);
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(state => state.favourites.items);
  const [imageError, setImageError] = React.useState(false);
  const {colors: themeColors} = useTheme();

  const isFavourite = recipe ? favourites.some(item => item.id === recipe.id) : false;

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <ActivityIndicator size="large" color={themeColors.primary} />
        <Text style={[styles.loadingText, {color: themeColors.textSecondary}]}>Loading recipe...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <Feather name="alert-circle" size={48} color={themeColors.error} />
        <Text style={[styles.errorTitle, {color: themeColors.textPrimary}]}>Failed to load recipe</Text>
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

  if (!recipe) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <Feather name="inbox" size={48} color={themeColors.textSecondary} />
        <Text style={[styles.emptyTitle, {color: themeColors.textPrimary}]}>Recipe not found</Text>
      </View>
    );
  }

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <ScrollView style={[styles.container, {backgroundColor: themeColors.background}]} contentContainerStyle={styles.scrollContent}>
      {imageError ? (
        <View style={[styles.imagePlaceholder, {backgroundColor: themeColors.border}]}>
          <Feather name="image" size={48} color={themeColors.textSecondary} />
        </View>
      ) : (
        <Image
          source={{uri: recipe.image}}
          style={styles.heroImage}
          resizeMode="cover"
          onError={() => setImageError(true)}
        />
      )}

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, {color: themeColors.textPrimary}]}>{recipe.name}</Text>
            <View style={styles.badgeContainer}>
              <View style={[styles.cuisineBadge, {backgroundColor: `${themeColors.primary}15`}]}>
                <Text style={[styles.cuisineBadgeText, {color: themeColors.primary}]}>{recipe.cuisine}</Text>
              </View>
              <View style={[styles.cuisineBadge, {backgroundColor: `${themeColors.primary}15`}]}>
                <Text style={[styles.cuisineBadgeText, {color: themeColors.primary}]}>{recipe.difficulty}</Text>
              </View>
              <View style={[styles.cuisineBadge, {backgroundColor: `${themeColors.primary}15`}]}>
                <Text style={[styles.cuisineBadgeText, {color: themeColors.primary}]}>{recipe.mealType}</Text>
              </View>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.favouriteButton, {borderColor: themeColors.border}, isFavourite && styles.favouriteButtonActive]}
            onPress={() => recipe && dispatch(toggleFavourite(recipe))}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Feather
              name={isFavourite ? 'heart' : 'heart'}
              size={24}
              color={isFavourite ? themeColors.surface : themeColors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.metricsRow}>
          <View style={[styles.metricCard, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}>
            <View style={[styles.metricIconContainer, {backgroundColor: `${themeColors.primary}15`}]}>
              <Feather name="clock" size={16} color={themeColors.primary} />
            </View>
            <Text style={[styles.metricValue, {color: themeColors.textPrimary}]} numberOfLines={1}>{totalTime}m</Text>
            <Text style={[styles.metricLabel, {color: themeColors.textSecondary}]} numberOfLines={1}>Time</Text>
          </View>
          <View style={[styles.metricCard, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}>
            <View style={[styles.metricIconContainer, {backgroundColor: `${themeColors.primary}15`}]}>
              <Feather name="users" size={16} color={themeColors.primary} />
            </View>
            <Text style={[styles.metricValue, {color: themeColors.textPrimary}]} numberOfLines={1}>{recipe.servings}</Text>
            <Text style={[styles.metricLabel, {color: themeColors.textSecondary}]} numberOfLines={1}>Servings</Text>
          </View>
          <View style={[styles.metricCard, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}>
            <View style={[styles.metricIconContainer, {backgroundColor: `${themeColors.primary}15`}]}>
              <Feather name="zap" size={16} color={themeColors.primary} />
            </View>
            <Text style={[styles.metricValue, {color: themeColors.textPrimary}]} numberOfLines={1}>{recipe.caloriesPerServing}</Text>
            <Text style={[styles.metricLabel, {color: themeColors.textSecondary}]} numberOfLines={1}>Calories</Text>
          </View>
          <View style={[styles.metricCard, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}>
            <View style={[styles.metricIconContainer, {backgroundColor: `${themeColors.primary}15`}]}>
              <Feather name="star" size={16} color={themeColors.primary} />
            </View>
            <Text style={[styles.metricValue, {color: themeColors.textPrimary}]} numberOfLines={1}>{recipe.rating.toFixed(1)}</Text>
            <Text style={[styles.metricLabel, {color: themeColors.textSecondary}]} numberOfLines={1}>Rating</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, {color: themeColors.textPrimary}]}>Ingredients</Text>
          <View style={[styles.ingredientsCard, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}>
            {recipe.ingredients.map((ingredient, index) => (
              <React.Fragment key={index}>
                <View style={styles.ingredientItem}>
                  <View style={[styles.bulletPoint, {backgroundColor: themeColors.primary}]} />
                  <Text style={[styles.ingredientText, {color: themeColors.textPrimary}]}>{ingredient}</Text>
                </View>
                {index < recipe.ingredients.length - 1 && <View style={[styles.divider, {backgroundColor: themeColors.border}]} />}
              </React.Fragment>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, {color: themeColors.textPrimary}]}>Instructions</Text>
          <View style={[styles.instructionsCard, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}>
            {recipe.instructions.map((instruction, index) => (
              <React.Fragment key={index}>
                <View style={styles.instructionItem}>
                  <View style={[styles.stepNumber, {backgroundColor: themeColors.primary}]}>
                    <Text style={styles.stepNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={[styles.instructionText, {color: themeColors.textPrimary}]}>{instruction}</Text>
                </View>
                {index < recipe.instructions.length - 1 && <View style={[styles.divider, {backgroundColor: themeColors.border}]} />}
              </React.Fragment>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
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
  },
  heroImage: {
    width: '100%',
    height: 230,
    backgroundColor: colors.border,
  },
  imagePlaceholder: {
    width: '100%',
    height: 230,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  titleContainer: {
    flex: 1,
    marginRight: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  cuisineBadge: {
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  cuisineBadgeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '500',
  },
  favouriteButton: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  favouriteButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 88,
    justifyContent: 'center',
  },
  metricIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  metricValue: {
    ...typography.heading,
    color: colors.textPrimary,
    fontWeight: '700',
    marginBottom: spacing.xs,
    fontSize: 16,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    fontSize: 11,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  ingredientsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  bulletPoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 5,
    marginRight: spacing.sm,
  },
  ingredientText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  instructionsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    marginTop: 2,
  },
  stepNumberText: {
    ...typography.caption,
    color: colors.surface,
    fontWeight: '600',
  },
  instructionText: {
    ...typography.body,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
});