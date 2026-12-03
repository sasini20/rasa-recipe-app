import {useSelector} from 'react-redux';
import type {RootState} from '../../app/store';
import {colors, darkColors} from './colors';

export function useTheme() {
  const themeMode = useSelector((state: RootState) => state.theme.mode);
  const themeColors = themeMode === 'dark' ? darkColors : colors;

  return {
    mode: themeMode,
    colors: themeColors,
  };
}
