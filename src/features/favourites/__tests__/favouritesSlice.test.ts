import {createAppStore} from '../../../app/store';
import favouritesReducer, {
  toggleFavourite,
  removeFavourite,
} from '../favouritesSlice';
import * as favouritesStorage from '../favouritesStorage';
import type {Recipe} from '../../recipes/types';

jest.mock('../favouritesStorage', () => ({
  loadFavouritesFromStorage: jest.fn(() => []),
  saveFavouritesToStorage: jest.fn(),
}));

const mockRecipe: Recipe = {
  id: 1,
  name: 'Test Recipe',
  ingredients: ['ingredient 1', 'ingredient 2'],
  instructions: ['step 1', 'step 2'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  servings: 2,
  difficulty: 'Easy',
  cuisine: 'Test',
  caloriesPerServing: 300,
  tags: ['test'],
  image: 'https://example.com/image.jpg',
  rating: 4.5,
  reviewCount: 10,
  mealType: 'Dinner',
};

describe('favouritesSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should have empty initial state', () => {
    const store = createAppStore();
    const state = store.getState().favourites;
    expect(state.items).toEqual([]);
  });

  it('should add and remove a recipe via toggleFavourite', () => {
    const store = createAppStore();

    store.dispatch(toggleFavourite(mockRecipe));
    expect(store.getState().favourites.items).toHaveLength(1);
    expect(store.getState().favourites.items[0].id).toBe(1);
    expect(favouritesStorage.saveFavouritesToStorage).toHaveBeenCalledTimes(1);

    store.dispatch(toggleFavourite(mockRecipe));
    expect(store.getState().favourites.items).toHaveLength(0);
    expect(favouritesStorage.saveFavouritesToStorage).toHaveBeenCalledTimes(2);
  });

  it('should remove only the matching recipe ID via removeFavourite', () => {
    const mockRecipe2: Recipe = {...mockRecipe, id: 2};
    const store = createAppStore();

    store.dispatch(toggleFavourite(mockRecipe));
    store.dispatch(toggleFavourite(mockRecipe2));
    expect(store.getState().favourites.items).toHaveLength(2);

    store.dispatch(removeFavourite(1));
    const state = store.getState().favourites;

    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe(2);
    expect(favouritesStorage.saveFavouritesToStorage).toHaveBeenCalledTimes(3);
  });

  it('keeps favourite reducers free of storage writes', () => {
    favouritesReducer(undefined, toggleFavourite(mockRecipe));
    expect(favouritesStorage.saveFavouritesToStorage).not.toHaveBeenCalled();
  });
});