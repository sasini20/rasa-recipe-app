import React, {useCallback} from 'react';
import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {MainTabScreenProps} from '../../app/navigation/types';
import {RecipeCard} from '../recipes/RecipeCard';
import type {Recipe} from '../recipes/types';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {removeFavourite, toggleFavourite} from './favouritesSlice';
import {radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';

export function FavouritesScreen({navigation}: MainTabScreenProps<'FavouritesTab'>) {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(state => state.favourites.items);
  const {colors: themeColors} = useTheme();

  const handleRecipePress = useCallback(
    (recipeId: number) => {
      navigation.navigate('HomeTab', {
        screen: 'Details',
        params: {recipeId},
      });
    },
    [navigation],
  );

  const handleExploreRecipes = useCallback(() => {
    navigation.navigate('HomeTab', {
      screen: 'HomeList',
    });
  }, [navigation]);

  const handleToggleFavourite = useCallback(
    (recipe: Recipe) => {
      dispatch(toggleFavourite(recipe));
    },
    [dispatch],
  );

  const handleRemoveFavourite = useCallback(
    (recipeId: number) => {
      dispatch(removeFavourite(recipeId));
    },
    [dispatch],
  );

  const renderRecipeCard = useCallback(
    ({item}: {item: Recipe}) => (
      <View style={styles.cardContainer}>
        <RecipeCard
          recipe={item}
          onPress={handleRecipePress}
          isFavourite
          onToggleFavourite={handleToggleFavourite}
        />
        <TouchableOpacity
          style={[
            styles.removeButton,
            {
              backgroundColor: `${themeColors.error}12`,
              borderColor: `${themeColors.error}35`,
            },
          ]}
          onPress={() => handleRemoveFavourite(item.id)}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name} from favourites`}
          hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
        >
          <Feather name="trash-2" size={16} color={themeColors.error} />
          <Text style={[styles.removeButtonText, {color: themeColors.error}]}>
            Remove from Favourites
          </Text>
        </TouchableOpacity>
      </View>
    ),
    [handleRecipePress, handleToggleFavourite, handleRemoveFavourite, themeColors],
  );

  const renderListHeader = () => (
    <View
      style={[
        styles.listHeader,
        {
          backgroundColor: themeColors.surfaceElevated,
          borderColor: themeColors.border,
        },
      ]}
    >
      <View style={styles.headerTopRow}>
        <View style={[styles.headerIcon, {backgroundColor: themeColors.badgeBg}]}>
          <Feather name="heart" size={20} color={themeColors.primary} />
        </View>
        <View style={styles.headerCopy}>
          <Text style={[styles.headerTitle, {color: themeColors.textPrimary}]}>
            Your Recipe Box
          </Text>
          <Text style={[styles.headerSubtitle, {color: themeColors.textSecondary}]}>
            {favourites.length} {favourites.length === 1 ? 'recipe' : 'recipes'} saved offline
          </Text>
        </View>
      </View>
      <View style={[styles.offlineNote, {backgroundColor: themeColors.badgeNeutralBg}]}>
        <Feather name="download-cloud" size={14} color={themeColors.textSecondary} />
        <Text style={[styles.offlineText, {color: themeColors.textSecondary}]}>
          Ready whenever you are, even offline
        </Text>
      </View>
    </View>
  );

  if (favourites.length === 0) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <View style={[styles.emptyIconCircle, {backgroundColor: themeColors.badgeBg}]}>
          <Feather name="heart" size={40} color={themeColors.primary} />
        </View>
        <Text style={[styles.emptyTitle, {color: themeColors.textPrimary}]}>No Favourites Yet</Text>
        <Text style={[styles.emptyMessage, {color: themeColors.textSecondary}]}>
          Tap the heart icon on any recipe card or details page to save your favourite dishes here.
        </Text>
        <TouchableOpacity
          style={[styles.exploreButton, {backgroundColor: themeColors.primary}]}
          onPress={handleExploreRecipes}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Explore recipes"
        >
          <Feather name="compass" size={18} color={themeColors.onPrimary} />
          <Text style={[styles.exploreButtonText, {color: themeColors.onPrimary}]}>
            Explore Recipes
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      style={[styles.list, {backgroundColor: themeColors.background}]}
      data={favourites}
      renderItem={renderRecipeCard}
      keyExtractor={item => item.id.toString()}
      ListHeaderComponent={renderListHeader}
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
  emptyIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    ...typography.title,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptyMessage: {
    ...typography.body,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
    maxWidth: 320,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  exploreButtonText: {
    ...typography.body,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  listHeader: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.md,
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCopy: {
    flex: 1,
  },
  headerTitle: {
    ...typography.heading,
    fontSize: 20,
    fontWeight: '700',
  },
  headerSubtitle: {
    ...typography.caption,
  },
  offlineNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  offlineText: {
    ...typography.caption,
    flex: 1,
  },
  cardContainer: {
    marginBottom: spacing.md,
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    minHeight: MIN_TOUCH_TARGET,
    marginTop: -spacing.xs,
    borderWidth: 1,
  },
  removeButtonText: {
    ...typography.caption,
    fontWeight: '700',
  },
});
