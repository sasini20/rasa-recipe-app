import React from 'react';
import {TouchableOpacity, Text, StyleSheet, View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {getFocusedRouteNameFromRoute} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import {ProfileScreen} from '../../features/auth/ProfileScreen';
import {FavouritesScreen} from '../../features/favourites/FavouritesScreen';
import {logoutUser, selectUser} from '../../features/auth/authSlice';
import {toggleTheme} from '../../features/theme/themeSlice';
import {radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {HomeStackNavigator} from './HomeStackNavigator';
import type {MainTabParamList} from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const headerStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingRight: spacing.xs,
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    maxWidth: 115,
  },
  userName: {
    ...typography.caption,
    fontWeight: '600',
    flexShrink: 1,
  },
  iconButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.md,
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

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
    : 'Chef';

  return (
    <View style={headerStyles.container}>
      <View style={[headerStyles.userBadge, {backgroundColor: themeColors.badgeNeutralBg}]}>
        <Feather name="user" size={13} color={themeColors.primary} />
        <Text
          style={[headerStyles.userName, {color: themeColors.textPrimary}]}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {displayName}
        </Text>
      </View>
      <TouchableOpacity
        style={[headerStyles.iconButton, {backgroundColor: themeColors.badgeNeutralBg}]}
        onPress={handleToggleTheme}
        accessibilityRole="button"
        accessibilityLabel={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
      >
        <Feather name={mode === 'dark' ? 'sun' : 'moon'} size={20} color={themeColors.primary} />
      </TouchableOpacity>
      <TouchableOpacity
        style={[headerStyles.iconButton, {backgroundColor: themeColors.badgeNeutralBg}]}
        onPress={handleLogout}
        accessibilityRole="button"
        accessibilityLabel="Sign out"
        hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
      >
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

function ProfileTabIcon({color, size}: {color: string; size: number}) {
  return <Feather name="user" size={size} color={color} />;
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
          tabBarItemStyle: {
            minHeight: MIN_TOUCH_TARGET,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
          tabBarStyle: {
            backgroundColor: themeColors.surface,
            borderTopColor: themeColors.border,
            paddingTop: spacing.xs,
          },
          headerStyle: {
            backgroundColor: themeColors.surface,
          },
          headerShadowVisible: false,
          headerTintColor: themeColors.textPrimary,
          headerTitleStyle: {
            ...typography.heading,
            color: themeColors.textPrimary,
          },
        };
      }}
    >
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
          tabBarLabel: 'Favourites',
          tabBarIcon: FavouritesTabIcon,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          headerShown: true,
          headerRight: HeaderRight,
          tabBarLabel: 'Profile',
          tabBarIcon: ProfileTabIcon,
        }}
      />
    </Tab.Navigator>
  );
}
