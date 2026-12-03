import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import type {MainTabScreenProps} from '../../app/navigation/types';
import {RecipeCard} from '../recipes/RecipeCard';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {removeFavourite} from './favouritesSlice';
import {colors, radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';

export function FavouritesScreen({navigation}: MainTabScreenProps<'FavouritesTab'>) {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(state => state.favourites.items);
  const {colors: themeColors} = useTheme();

  const handleRecipePress = (recipeId: number) => {
    navigation.navigate('HomeTab', {
      screen: 'Details',
      params: {recipeId},
    } as never);
  };

  const handleRemoveFavourite = (recipeId: number) => {
    dispatch(removeFavourite(recipeId));
  };

  const renderRecipeCard = ({item}: {item: any}) => (
    <View style={styles.cardContainer}>
      <RecipeCard recipe={item} onPress={handleRecipePress} />
      <TouchableOpacity
        style={[styles.removeButton, {backgroundColor: `${themeColors.error}10`, borderColor: `${themeColors.error}30`}]}
        onPress={() => handleRemoveFavourite(item.id)}
        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
        <Feather name="trash-2" size={16} color={themeColors.error} />
        <Text style={[styles.removeButtonText, {color: themeColors.error}]}>Remove</Text>
      </TouchableOpacity>
    </View>
  );

  if (favourites.length === 0) {
    return (
      <View style={[styles.centerContainer, {backgroundColor: themeColors.background}]}>
        <Feather name="heart" size={64} color={themeColors.textSecondary} />
        <Text style={[styles.emptyTitle, {color: themeColors.textPrimary}]}>No Favourites Yet</Text>
        <Text style={[styles.emptyMessage, {color: themeColors.textSecondary}]}>
          Tap the heart icon on any recipe to save it here for quick access.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={favourites}
      renderItem={renderRecipeCard}
      keyExtractor={item => item.id.toString()}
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
  emptyTitle: {
    ...typography.title,
    color: colors.textPrimary,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  emptyMessage: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  listContent: {
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  cardContainer: {
    marginBottom: spacing.lg,
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: `${colors.error}10`,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    minHeight: MIN_TOUCH_TARGET,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: `${colors.error}30`,
  },
  removeButtonText: {
    ...typography.caption,
    color: colors.error,
    fontWeight: '600',
  },
});