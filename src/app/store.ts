import {combineReducers, configureStore, createListenerMiddleware} from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import favouritesReducer, {
  removeFavourite,
  toggleFavourite,
} from '../features/favourites/favouritesSlice';
import {saveFavouritesToStorage} from '../features/favourites/favouritesStorage';
import themeReducer, {setTheme, toggleTheme} from '../features/theme/themeSlice';
import {saveThemeToStorage} from '../shared/theme/themeStorage';
import {recipesApi} from '../features/recipes/recipesApi';

const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  theme: themeReducer,
  [recipesApi.reducerPath]: recipesApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware()
        .prepend(createPersistenceListenerMiddleware())
        .concat(recipesApi.middleware),
  });
}

export function createPersistenceListenerMiddleware() {
  const listener = createListenerMiddleware<RootState>();
  listener.startListening({
    actionCreator: setTheme,
    effect: (_, listenerApi) => {
      saveThemeToStorage(listenerApi.getState().theme.mode);
    },
  });
  listener.startListening({
    actionCreator: toggleTheme,
    effect: (_, listenerApi) => {
      saveThemeToStorage(listenerApi.getState().theme.mode);
    },
  });
  listener.startListening({
    actionCreator: toggleFavourite,
    effect: (_, listenerApi) => {
      saveFavouritesToStorage(listenerApi.getState().favourites.items);
    },
  });
  listener.startListening({
    actionCreator: removeFavourite,
    effect: (_, listenerApi) => {
      saveFavouritesToStorage(listenerApi.getState().favourites.items);
    },
  });
  return listener.middleware;
}

export const store = createAppStore();
export type AppDispatch = typeof store.dispatch;