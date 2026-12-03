import React, {useState} from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {Recipe} from './types';
import {colors, radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';

interface RecipeCardProps {
  recipe: Recipe;
  onPress: (recipeId: number) => void;
}

export function RecipeCard({recipe, onPress}: RecipeCardProps) {
  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
  const [imageError, setImageError] = useState(false);
  const {colors: themeColors} = useTheme();

  return (
    <TouchableOpacity
      style={[styles.card, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}
      onPress={() => onPress(recipe.id)}
      activeOpacity={0.7}>
      {imageError ? (
        <View style={[styles.imagePlaceholder, {backgroundColor: themeColors.border}]}>
          <Feather name="image" size={40} color={themeColors.textSecondary} />
        </View>
      ) : (
        <View>
          <Image
            source={{uri: recipe.image}}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
          <View style={[styles.ratingPill, {backgroundColor: themeColors.primary}]}>
            <Feather name="star" size={12} color={themeColors.surface} />
            <Text style={styles.ratingPillText}>{recipe.rating}</Text>
          </View>
        </View>
      )}
      <View style={styles.content}>
        <Text style={[styles.name, {color: themeColors.textPrimary}]} numberOfLines={2}>
          {recipe.name}
        </Text>
        <View style={styles.badgeContainer}>
          <View style={[styles.badge, {backgroundColor: `${themeColors.primary}15`}]}>
            <Text style={[styles.badgeText, {color: themeColors.primary}]}>{recipe.cuisine}</Text>
          </View>
          <View style={[styles.badge, {backgroundColor: `${themeColors.primary}15`}]}>
            <Text style={[styles.badgeText, {color: themeColors.primary}]}>{recipe.difficulty}</Text>
          </View>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={14} color={themeColors.textSecondary} />
            <Text style={[styles.metaText, {color: themeColors.textSecondary}]}>{totalTime} min</Text>
          </View>
          <View style={styles.metaItem}>
            <Feather name="activity" size={14} color={themeColors.textSecondary} />
            <Text style={[styles.metaText, {color: themeColors.textSecondary}]}>{recipe.caloriesPerServing} cal</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    minHeight: MIN_TOUCH_TARGET,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: colors.border,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  imagePlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: colors.border,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingPill: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  ratingPillText: {
    ...typography.caption,
    color: colors.surface,
    fontWeight: '600',
  },
  content: {
    padding: spacing.md,
  },
  name: {
    ...typography.heading,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  badge: {
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  badgeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  ratingText: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  reviewCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
