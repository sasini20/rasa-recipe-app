import {createAppStore} from '../../../app/store';
import themeReducer, {setTheme, toggleTheme} from '../themeSlice';
import * as themeStorage from '../../../shared/theme/themeStorage';

jest.mock('../../../shared/theme/themeStorage', () => ({
  loadThemeFromStorage: jest.fn(() => 'light'),
  saveThemeToStorage: jest.fn(),
}));

describe('themeSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should have default initial state as light', () => {
    const store = createAppStore();
    expect(store.getState().theme.mode).toBe('light');
  });

  it('should toggle theme between light and dark and persist', () => {
    const store = createAppStore();

    store.dispatch(toggleTheme());
    expect(store.getState().theme.mode).toBe('dark');
    expect(themeStorage.saveThemeToStorage).toHaveBeenCalledWith('dark');

    store.dispatch(toggleTheme());
    expect(store.getState().theme.mode).toBe('light');
    expect(themeStorage.saveThemeToStorage).toHaveBeenCalledWith('light');
  });

  it('should set theme explicitly via setTheme', () => {
    const store = createAppStore();

    store.dispatch(setTheme('dark'));
    expect(store.getState().theme.mode).toBe('dark');
    expect(themeStorage.saveThemeToStorage).toHaveBeenCalledWith('dark');

    store.dispatch(setTheme('light'));
    expect(store.getState().theme.mode).toBe('light');
    expect(themeStorage.saveThemeToStorage).toHaveBeenCalledWith('light');
  });

  it('keeps theme reducers free of storage writes', () => {
    jest.clearAllMocks();
    expect(themeReducer(undefined, setTheme('dark')).mode).toBe('dark');
    expect(themeStorage.saveThemeToStorage).not.toHaveBeenCalled();
  });
});
