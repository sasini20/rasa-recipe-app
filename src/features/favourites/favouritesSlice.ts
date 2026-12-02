import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import type {Recipe} from '../recipes/types';
import {loadFavouritesFromStorage, saveFavouritesToStorage} from './favouritesStorage';

interface FavouritesState {
  items: Recipe[];
}

const initialState: FavouritesState = {
  items: loadFavouritesFromStorage(),
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavourite: (state, action: PayloadAction<Recipe>) => {
      const recipe = action.payload;
      const existingIndex = state.items.findIndex(item => item.id === recipe.id);
      
      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.push(recipe);
      }
      
      saveFavouritesToStorage(state.items);
    },
    removeFavourite: (state, action: PayloadAction<number>) => {
      const recipeId = action.payload;
      state.items = state.items.filter(item => item.id !== recipeId);
      saveFavouritesToStorage(state.items);
    },
  },
});

export const {toggleFavourite, removeFavourite} = favouritesSlice.actions;
export default favouritesSlice.reducer;
