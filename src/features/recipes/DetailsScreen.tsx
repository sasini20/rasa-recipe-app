import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {HomeStackScreenProps} from '../../app/navigation/types';
import {useGetRecipeByIdQuery} from './recipesApi';
import {radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {toggleFavourite} from '../favourites/favouritesSlice';

export function DetailsScreen({route}: HomeStackScreenProps<'Details'>) {
  const {recipeId} = route.params;
  const {data: recipe, isLoading, isError, refetch} = useGetRecipeByIdQuery(recipeId);
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(state => state.favourites.items);
  const [imageError, setImageError] = React.useState(false);
  const [checkedIngredients, setCheckedIngredients] = React.useState<Set<number>>(() => new Set());
  const {colors: themeColors} = useTheme();

  React.useEffect(() => {
    setCheckedIngredients(new Set());
  }, [recipeId]);

  const isFavourite = recipe ? favourites.some(item => item.id === recipe.id) : false;

  if (isLoading) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <ActivityIndicator size="large" color={themeColors.primary} />
        <Text style={[styles.loadingText, {color: themeColors.textSecondary}]}>
          Loading recipe...
        </Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <View style={[styles.stateIconCircle, {backgroundColor: `${themeColors.error}15`}]}>
          <Feather name="alert-circle" size={40} color={themeColors.error} />
        </View>
        <Text style={[styles.errorTitle, {color: themeColors.textPrimary}]}>
          Failed to load recipe
        </Text>
        <Text style={[styles.errorMessage, {color: themeColors.textSecondary}]}>
          Please check your connection and try again.
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, {backgroundColor: themeColors.primary}]}
          onPress={() => refetch()}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Retry loading recipe"
        >
          <Feather name="refresh-cw" size={16} color={themeColors.onPrimary} />
          <Text style={[styles.retryButtonText, {color: themeColors.onPrimary}]}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <View style={[styles.stateIconCircle, {backgroundColor: themeColors.badgeNeutralBg}]}>
          <Feather name="inbox" size={40} color={themeColors.textSecondary} />
        </View>
        <Text style={[styles.emptyTitle, {color: themeColors.textPrimary}]}>Recipe not found</Text>
      </View>
    );
  }

  const mealTypeLabel = Array.isArray(recipe.mealType)
    ? recipe.mealType.join(', ')
    : recipe.mealType;

  return (
    <ScrollView
      style={[styles.container, {backgroundColor: themeColors.background}]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroWrapper}>
        {imageError ? (
          <View
            style={[
              styles.imagePlaceholder,
              {
                backgroundColor: themeColors.badgeNeutralBg,
                borderColor: themeColors.border,
              },
            ]}
          >
            <Feather name="image" size={48} color={themeColors.textSecondary} />
          </View>
        ) : (
          <Image
            source={{uri: recipe.image}}
            style={[styles.heroImage, {backgroundColor: themeColors.badgeNeutralBg}]}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        )}
        <View
          style={[
            styles.heroBadge,
            {
              backgroundColor: themeColors.surfaceElevated,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={[styles.heroBadgeIcon, {backgroundColor: themeColors.badgeBg}]}>
            <Feather name="award" size={16} color={themeColors.primary} />
          </View>
          <Text style={[styles.heroBadgeText, {color: themeColors.textPrimary}]}>
            A recipe worth sharing
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, {color: themeColors.textPrimary}]}>{recipe.name}</Text>
            <View style={styles.badgeContainer}>
              <View style={[styles.badge, {backgroundColor: themeColors.badgeBg}]}>
                <Text style={[styles.badgeText, {color: themeColors.primary}]}>
                  {recipe.cuisine}
                </Text>
              </View>
              <View style={[styles.badge, {backgroundColor: themeColors.badgeNeutralBg}]}>
                <Text style={[styles.badgeText, {color: themeColors.textSecondary}]}>
                  {recipe.difficulty}
                </Text>
              </View>
              {Boolean(mealTypeLabel) && (
                <View style={[styles.badge, {backgroundColor: themeColors.badgeNeutralBg}]}>
                  <Text style={[styles.badgeText, {color: themeColors.textSecondary}]}>
                    {mealTypeLabel}
                  </Text>
                </View>
              )}
            </View>
          </View>
          <TouchableOpacity
            style={[
              styles.favouriteButton,
              {
                backgroundColor: isFavourite ? themeColors.favourite : themeColors.surface,
                borderColor: isFavourite ? themeColors.favourite : themeColors.border,
              },
            ]}
            onPress={() => dispatch(toggleFavourite(recipe))}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
            hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}
          >
            <Feather
              name="heart"
              size={22}
              color={isFavourite ? themeColors.onPrimary : themeColors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.prepCookRow}>
          <Feather name="clock" size={14} color={themeColors.textSecondary} />
          <Text style={[styles.prepCookText, {color: themeColors.textSecondary}]}>
            Prep {recipe.prepTimeMinutes} min • Cook {recipe.cookTimeMinutes} min •{' '}
            {recipe.reviewCount} reviews
          </Text>
        </View>

        <View style={styles.metricsRow}>
          <View
            style={[
              styles.metricCard,
              {
                backgroundColor: themeColors.surfaceElevated,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={[styles.metricIconContainer, {backgroundColor: themeColors.badgeBg}]}>
              <Feather name="clock" size={15} color={themeColors.primary} />
            </View>
            <Text style={[styles.metricValue, {color: themeColors.textPrimary}]} numberOfLines={1}>
              {recipe.prepTimeMinutes}m
            </Text>
            <Text
              style={[styles.metricLabel, {color: themeColors.textSecondary}]}
              numberOfLines={1}
            >
              Prep
            </Text>
          </View>
          <View
            style={[
              styles.metricCard,
              {
                backgroundColor: themeColors.surfaceElevated,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={[styles.metricIconContainer, {backgroundColor: themeColors.badgeBg}]}>
              <Feather name="activity" size={15} color={themeColors.primary} />
            </View>
            <Text style={[styles.metricValue, {color: themeColors.textPrimary}]} numberOfLines={1}>
              {recipe.cookTimeMinutes}m
            </Text>
            <Text
              style={[styles.metricLabel, {color: themeColors.textSecondary}]}
              numberOfLines={1}
            >
              Cook
            </Text>
          </View>
          <View
            style={[
              styles.metricCard,
              {
                backgroundColor: themeColors.surfaceElevated,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={[styles.metricIconContainer, {backgroundColor: themeColors.badgeBg}]}>
              <Feather name="users" size={15} color={themeColors.primary} />
            </View>
            <Text style={[styles.metricValue, {color: themeColors.textPrimary}]} numberOfLines={1}>
              {recipe.servings}
            </Text>
            <Text
              style={[styles.metricLabel, {color: themeColors.textSecondary}]}
              numberOfLines={1}
            >
              Servings
            </Text>
          </View>
          <View
            style={[
              styles.metricCard,
              {
                backgroundColor: themeColors.surfaceElevated,
                borderColor: themeColors.border,
              },
            ]}
          >
            <View style={[styles.metricIconContainer, {backgroundColor: themeColors.badgeBg}]}>
              <Feather name="zap" size={15} color={themeColors.primary} />
            </View>
            <Text style={[styles.metricValue, {color: themeColors.textPrimary}]} numberOfLines={1}>
              {recipe.caloriesPerServing}
            </Text>
            <Text
              style={[styles.metricLabel, {color: themeColors.textSecondary}]}
              numberOfLines={1}
            >
              Calories
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            isFavourite
              ? {backgroundColor: themeColors.primary}
              : [
                  styles.saveButtonUnselected,
                  {
                    backgroundColor: themeColors.surface,
                    borderColor: themeColors.primary,
                  },
                ],
          ]}
          onPress={() => dispatch(toggleFavourite(recipe))}
          activeOpacity={0.82}
          accessibilityRole="button"
          accessibilityLabel={
            isFavourite ? 'Remove recipe from favourites' : 'Save recipe to favourites'
          }
        >
          <Feather
            name="heart"
            size={18}
            color={isFavourite ? themeColors.onPrimary : themeColors.primary}
          />
          <Text
            style={[
              styles.saveButtonText,
              {color: isFavourite ? themeColors.onPrimary : themeColors.primary},
            ]}
          >
            {isFavourite ? 'Saved to Favourites' : 'Save to Favourites'}
          </Text>
        </TouchableOpacity>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <Feather name="list" size={18} color={themeColors.primary} />
              <Text style={[styles.sectionTitle, {color: themeColors.textPrimary}]}>
                Ingredients
              </Text>
            </View>
            <Text style={[styles.sectionCount, {color: themeColors.textSecondary}]}>
              {recipe.ingredients.length} items
            </Text>
          </View>
          <View
            style={[
              styles.listCard,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
              },
            ]}
          >
            {recipe.ingredients.map((ingredient, index) => {
              const isChecked = checkedIngredients.has(index);
              return (
                <React.Fragment key={index}>
                  <Pressable
                    style={[
                      styles.ingredientItem,
                      isChecked && {backgroundColor: themeColors.badgeBg},
                    ]}
                    onPress={() => {
                      setCheckedIngredients(previous => {
                        const next = new Set(previous);
                        if (next.has(index)) {
                          next.delete(index);
                        } else {
                          next.add(index);
                        }
                        return next;
                      });
                    }}
                    accessibilityRole="checkbox"
                    accessibilityLabel={`Ingredient ${ingredient}`}
                    accessibilityState={{checked: isChecked}}
                  >
                    <View
                      style={[
                        styles.ingredientCheck,
                        {
                          backgroundColor: isChecked ? themeColors.primary : themeColors.surface,
                          borderColor: isChecked ? themeColors.primary : themeColors.border,
                        },
                      ]}
                    >
                      {isChecked && (
                        <Feather name="check" size={13} color={themeColors.onPrimary} />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.ingredientText,
                        {
                          color: isChecked ? themeColors.textSecondary : themeColors.textPrimary,
                        },
                        isChecked && styles.checkedIngredientText,
                      ]}
                    >
                      {ingredient}
                    </Text>
                  </Pressable>
                  {index < recipe.ingredients.length - 1 && (
                    <View style={[styles.divider, {backgroundColor: themeColors.border}]} />
                  )}
                </React.Fragment>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <Feather name="book-open" size={18} color={themeColors.primary} />
              <Text style={[styles.sectionTitle, {color: themeColors.textPrimary}]}>
                Instructions
              </Text>
            </View>
            <Text style={[styles.sectionCount, {color: themeColors.textSecondary}]}>
              {recipe.instructions.length} steps
            </Text>
          </View>
          <View
            style={[
              styles.listCard,
              {
                backgroundColor: themeColors.surface,
                borderColor: themeColors.border,
              },
            ]}
          >
            {recipe.instructions.map((instruction, index) => (
              <React.Fragment key={index}>
                <View style={styles.instructionItem}>
                  <View style={[styles.stepNumber, {backgroundColor: themeColors.primary}]}>
                    <Text style={[styles.stepNumberText, {color: themeColors.onPrimary}]}>
                      {index + 1}
                    </Text>
                  </View>
                  <Text style={[styles.instructionText, {color: themeColors.textPrimary}]}>
                    {instruction}
                  </Text>
                </View>
                {index < recipe.instructions.length - 1 && (
                  <View style={[styles.divider, {backgroundColor: themeColors.border}]} />
                )}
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
  },
  scrollContent: {
    paddingBottom: spacing.xl,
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
  },
  heroWrapper: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: 240,
    borderRadius: radius.lg,
  },
  imagePlaceholder: {
    width: '100%',
    height: 240,
    borderRadius: radius.lg,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroBadge: {
    position: 'absolute',
    left: spacing.lg,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.sm,
  },
  heroBadgeIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadgeText: {
    ...typography.caption,
    fontWeight: '700',
  },
  content: {
    padding: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  titleContainer: {
    flex: 1,
    marginRight: spacing.md,
  },
  title: {
    ...typography.title,
    lineHeight: 30,
    marginBottom: spacing.sm,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '600',
    fontSize: 12,
  },
  favouriteButton: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
  },
  prepCookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  prepCookText: {
    ...typography.caption,
  },
  metricsRow: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
    gap: 6,
  },
  metricCard: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: 2,
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 92,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  metricIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  metricValue: {
    ...typography.heading,
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 2,
  },
  metricLabel: {
    ...typography.caption,
    textAlign: 'center',
    fontSize: 11,
  },
  saveButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  saveButtonUnselected: {
    borderWidth: 1.5,
  },
  saveButtonText: {
    ...typography.body,
    fontWeight: '700',
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.heading,
  },
  sectionCount: {
    ...typography.caption,
    fontWeight: '600',
  },
  listCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET,
    paddingVertical: spacing.xs,
  },
  ingredientCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  ingredientText: {
    ...typography.body,
    flex: 1,
    lineHeight: 22,
  },
  checkedIngredientText: {
    textDecorationLine: 'line-through',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm + 2,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    marginTop: 1,
  },
  stepNumberText: {
    ...typography.caption,
    fontWeight: '700',
  },
  instructionText: {
    ...typography.body,
    flex: 1,
    lineHeight: 22,
  },
});
