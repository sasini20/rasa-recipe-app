import React from 'react';
import {TouchableOpacity, Text, StyleSheet, View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {getFocusedRouteNameFromRoute} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import {FavouritesScreen} from '../../features/favourites/FavouritesScreen';
import {logoutUser, selectUser} from '../../features/auth/authSlice';
import {toggleTheme} from '../../features/theme/themeSlice';
import {colors, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {HomeStackNavigator} from './HomeStackNavigator';
import type {MainTabParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const headerStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  userName: {
    ...typography.body,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  iconButton: {
    height: MIN_TOUCH_TARGET,
    width: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButton: {
    height: MIN_TOUCH_TARGET,
    width: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

function HeaderRight() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const {mode, colors: themeColors} = useTheme();

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const handleToggleTheme = () => {
    dispatch(toggleTheme());
  };

  const displayName = user?.firstName || user?.username || 'User';

  return (
    <View style={headerStyles.container}>
      <TouchableOpacity
        style={headerStyles.iconButton}
        onPress={handleToggleTheme}
        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
        <Feather name={mode === 'dark' ? 'sun' : 'moon'} size={20} color={themeColors.primary} />
      </TouchableOpacity>
      <Text style={[headerStyles.userName, {color: themeColors.textPrimary}]}>{displayName}</Text>
      <TouchableOpacity
        style={headerStyles.logoutButton}
        onPress={handleLogout}
        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
        <Feather name="log-out" size={20} color={themeColors.primary} />
      </TouchableOpacity>
    </View>
  );
}

function HomeTabIcon({color, size}: {color: string; size: number}) {
  return <Feather name="home" size={size} color={color} />;
}

function FavouritesTabIcon({color, size}: {color: string; size: number}) {
  return <Feather name="heart" size={size} color={color} />;
}

export function MainTabs() {
  const {colors: themeColors} = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({route}) => {
        const routeName = getFocusedRouteNameFromRoute(route) as string;
        return {
          headerShown: routeName !== 'Details',
          tabBarActiveTintColor: themeColors.primary,
          tabBarInactiveTintColor: themeColors.textSecondary,
          tabBarStyle: {
            backgroundColor: themeColors.surface,
            borderTopColor: themeColors.border,
          },
          headerStyle: {
            backgroundColor: themeColors.surface,
          },
          headerTintColor: themeColors.textPrimary,
        };
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={({route}) => {
          const routeName = getFocusedRouteNameFromRoute(route) as string;
          return {
            title: 'Ceylon Spice',
            headerShown: routeName !== 'Details',
            headerRight: HeaderRight,
            tabBarLabel: 'Home',
            tabBarIcon: HomeTabIcon,
          };
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          title: 'Favourites',
          headerShown: true,
          headerRight: HeaderRight,
          tabBarIcon: FavouritesTabIcon,
        }}
      />
    </Tab.Navigator>
  );
}