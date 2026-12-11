import React, {useState} from 'react';
import {Image, Platform, Pressable, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {Recipe} from './types';
import {radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';

interface RecipeCardProps {
  recipe: Recipe;
  onPress: (recipeId: number) => void;
  isFavourite?: boolean;
  onToggleFavourite?: (recipe: Recipe) => void;
}

export function RecipeCard({
  recipe,
  onPress,
  isFavourite = false,
  onToggleFavourite,
}: RecipeCardProps) {
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const mealType = Array.isArray(recipe.mealType) ? recipe.mealType.join(', ') : recipe.mealType;
  const summary = [recipe.cuisine, mealType, `${totalTime} min`, `${recipe.servings} servings`]
    .filter(Boolean)
    .join(' · ');
  const [imageError, setImageError] = useState(false);
  const {colors: themeColors} = useTheme();

  return (
    <Pressable
      style={({pressed}) => [
        styles.card,
        {
          backgroundColor: themeColors.surfaceElevated,
          borderColor: themeColors.border,
          shadowColor: themeColors.textPrimary,
          opacity: pressed ? 0.92 : 1,
          transform: [{scale: pressed ? 0.985 : 1}],
        },
      ]}
      onPress={() => onPress(recipe.id)}
      accessibilityRole="button"
      accessibilityLabel={`Open recipe ${recipe.name}`}
      accessibilityHint="Opens ingredients and cooking instructions"
    >
      <View style={styles.imageWrapper}>
        <View
          style={[
            styles.imageContainer,
            {
              backgroundColor: themeColors.badgeNeutralBg,
              borderColor: themeColors.border,
            },
          ]}
        >
          {imageError ? (
            <View style={styles.imagePlaceholder}>
              <Feather name="image" size={36} color={themeColors.textSecondary} />
            </View>
          ) : (
            <Image
              source={{uri: recipe.image}}
              style={styles.image}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          )}

          <View style={[styles.ratingPill, {backgroundColor: themeColors.overlay}]}>
            <Feather name="star" size={12} color={themeColors.onPrimary} />
            <Text style={[styles.ratingPillText, {color: themeColors.onPrimary}]}>
              {recipe.rating.toFixed(1)}
            </Text>
          </View>

          {onToggleFavourite && (
            <TouchableOpacity
              style={styles.favouriteTouchTarget}
              onPress={() => onToggleFavourite(recipe)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={
                isFavourite
                  ? `Remove ${recipe.name} from favourites`
                  : `Add ${recipe.name} to favourites`
              }
              hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
            >
              <View
                style={[
                  styles.favouriteBadge,
                  {
                    backgroundColor: isFavourite ? themeColors.favourite : themeColors.overlay,
                  },
                ]}
              >
                <Feather name="heart" size={18} color={themeColors.onPrimary} />
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.content}>
        <Text style={[styles.name, {color: themeColors.textPrimary}]} numberOfLines={2}>
          {recipe.name}
        </Text>

        <Text
          style={[styles.description, {color: themeColors.textSecondary}]}
          numberOfLines={2}
        >
          {summary}
        </Text>

        <View style={styles.badgeContainer}>
          <View style={[styles.badge, {backgroundColor: themeColors.badgeBg}]}>
            <Text style={[styles.badgeText, {color: themeColors.primary}]} numberOfLines={1}>
              {recipe.cuisine}
            </Text>
          </View>
          <View style={[styles.badge, {backgroundColor: themeColors.badgeNeutralBg}]}>
            <Text style={[styles.badgeText, {color: themeColors.textSecondary}]} numberOfLines={1}>
              {recipe.difficulty}
            </Text>
          </View>
          <View
            style={[styles.badge, styles.timeBadge, {backgroundColor: themeColors.badgeNeutralBg}]}
          >
            <Feather name="clock" size={12} color={themeColors.textSecondary} />
            <Text style={[styles.badgeText, {color: themeColors.textSecondary}]} numberOfLines={1}>
              {totalTime} min
            </Text>
          </View>
        </View>

        <View style={[styles.metaRow, {borderTopColor: themeColors.border}]}>
          <View style={styles.metaGroup}>
            <View style={styles.metaItem}>
              <Feather name="zap" size={14} color={themeColors.primary} />
              <Text style={[styles.metaText, {color: themeColors.textSecondary}]}>
                {recipe.caloriesPerServing} cal
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Feather name="users" size={14} color={themeColors.textSecondary} />
              <Text style={[styles.metaText, {color: themeColors.textSecondary}]}>
                {recipe.servings} servings
              </Text>
            </View>
          </View>
          <View style={styles.viewCue}>
            <Text style={[styles.viewCueText, {color: themeColors.primary}]}>Cook</Text>
            <Feather name="chevron-right" size={15} color={themeColors.primary} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowOffset: {width: 0, height: 3},
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  imageWrapper: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  imageContainer: {
    height: 184,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingPill: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.sm,
  },
  ratingPillText: {
    ...typography.caption,
    fontWeight: '700',
  },
  favouriteTouchTarget: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  favouriteBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  name: {
    ...typography.heading,
    lineHeight: 24,
    marginBottom: spacing.xs,
  },
  description: {
    ...typography.caption,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '600',
    fontSize: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  metaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexShrink: 1,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    ...typography.caption,
  },
  viewCue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewCueText: {
    ...typography.caption,
    fontWeight: '700',
  },
});
