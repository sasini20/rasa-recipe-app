import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {loadThemeFromStorage, saveThemeToStorage} from '../../shared/theme/themeStorage';

interface ThemeState {
  mode: 'light' | 'dark';
}

const initialState: ThemeState = {
  mode: loadThemeFromStorage() as 'light' | 'dark',
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.mode = action.payload;
      saveThemeToStorage(action.payload);
    },
    toggleTheme: state => {
      const newMode = state.mode === 'light' ? 'dark' : 'light';
      state.mode = newMode;
      saveThemeToStorage(newMode);
    },
  },
});

export const {setTheme, toggleTheme} = themeSlice.actions;
export default themeSlice.reducer;
