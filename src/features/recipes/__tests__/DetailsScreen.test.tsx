import React from 'react';
import {TouchableOpacity} from 'react-native';
import {Provider} from 'react-redux';
import TestRenderer, {act} from 'react-test-renderer';
import {createAppStore} from '../../../app/store';
import {DetailsScreen} from '../DetailsScreen';
import {useGetRecipeByIdQuery} from '../recipesApi';
import type {Recipe} from '../types';

jest.mock('../recipesApi', () => ({
  ...jest.requireActual('../recipesApi'),
  useGetRecipeByIdQuery: jest.fn(),
}));

const queryMock = useGetRecipeByIdQuery as jest.Mock;

const recipe: Recipe = {
  id: 27,
  name: 'Coconut Curry',
  ingredients: ['coconut milk'],
  instructions: ['Simmer gently.'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  servings: 2,
  difficulty: 'Easy',
  cuisine: 'Sri Lankan',
  caloriesPerServing: 300,
  tags: ['curry'],
  image: 'https://example.com/curry.jpg',
  rating: 4.8,
  reviewCount: 12,
  mealType: 'Dinner',
};

describe('DetailsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryMock.mockReturnValue({
      data: recipe,
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });
  });

  it('fetches by recipe ID and toggles the favourite state', () => {
    const store = createAppStore();
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <Provider store={store}>
          <DetailsScreen
            route={{params: {recipeId: recipe.id}} as never}
            navigation={{} as never}
          />
        </Provider>,
      );
    });

    expect(queryMock).toHaveBeenCalledWith(recipe.id);
    const buttonsWithLabel = (label: string) =>
      renderer.root
        .findAllByType(TouchableOpacity)
        .filter(button => button.props.accessibilityLabel === label);
    expect(buttonsWithLabel('Add to favourites')).toHaveLength(1);
    expect(buttonsWithLabel('Save recipe to favourites')).toHaveLength(1);

    act(() => {
      buttonsWithLabel('Add to favourites')[0].props.onPress();
    });

    expect(store.getState().favourites.items.map(item => item.id)).toEqual([recipe.id]);
    expect(buttonsWithLabel('Remove from favourites')).toHaveLength(1);
    expect(buttonsWithLabel('Remove recipe from favourites')).toHaveLength(1);
    act(() => renderer.unmount());
  });
});
