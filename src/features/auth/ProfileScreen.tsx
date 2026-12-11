import React, {useEffect, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import Feather from 'react-native-vector-icons/Feather';
import type {MainTabScreenProps} from '../../app/navigation/types';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {logoutUser, selectUser, updateProfile} from './authSlice';
import {changePasswordSchema, editProfileSchema} from './schema';
import type {ChangePasswordFormData, EditProfileFormData} from './schema';
import * as authApi from './authApi';
import {getToken} from './secureToken';
import {toggleTheme} from '../theme/themeSlice';
import {MIN_TOUCH_TARGET, radius, spacing, typography, useTheme} from '../../shared/theme';

type Notice = {
  tone: 'success' | 'info' | 'error';
  text: string;
};

type ProfileScreenProps = MainTabScreenProps<'ProfileTab'>;

export function ProfileScreen({navigation}: ProfileScreenProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const favouriteCount = useAppSelector(state => state.favourites.items.length);
  const {mode, colors: themeColors} = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isPasswordFormVisible, setIsPasswordFormVisible] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [profileNotice, setProfileNotice] = useState<Notice | null>(null);
  const [passwordNotice, setPasswordNotice] = useState<Notice | null>(null);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const profileForm = useForm<EditProfileFormData>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
    },
  });
  const passwordForm = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });
  const {
    reset: resetProfileForm,
    handleSubmit: handleProfileSubmit,
    control: profileControl,
    formState: {errors: profileErrors},
  } = profileForm;
  const {
    reset: resetPasswordForm,
    handleSubmit: handlePasswordSubmit,
    control: passwordControl,
    formState: {errors: passwordErrors},
  } = passwordForm;

  useEffect(() => {
    if (user) {
      resetProfileForm({firstName: user.firstName, lastName: user.lastName});
    }
  }, [user, resetProfileForm]);

  if (!user) {
    return (
      <View style={[styles.emptyContainer, {backgroundColor: themeColors.background}]}>
        <Text style={[styles.bodyText, {color: themeColors.textSecondary}]}>
          Your profile is unavailable. Please sign in again.
        </Text>
      </View>
    );
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim() || user.username;
  const initials =
    `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase() ||
    user.username.slice(0, 2).toUpperCase();

  const onSaveProfile = async (values: EditProfileFormData) => {
    setIsSavingProfile(true);
    setProfileNotice(null);
    try {
      const result = await dispatch(updateProfile(values)).unwrap();
      setIsEditing(false);
      setProfileNotice({
        tone: result.serverUpdated ? 'success' : 'info',
        text: result.serverUpdated
          ? 'Profile saved. DummyJSON accepted the demo update; server changes may not persist after reload.'
          : `Profile saved on this device. The server update was not confirmed: ${result.serverError}`,
      });
    } catch (error) {
      setProfileNotice({
        tone: 'error',
        text: typeof error === 'string' ? error : 'Could not save your profile.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const onChangePassword = async (values: ChangePasswordFormData) => {
    setIsChangingPassword(true);
    setPasswordNotice(null);
    try {
      const token = await getToken();
      if (!token) {
        throw new Error('Your secure session is missing. Please sign in again.');
      }

      const sessionUser = await authApi.getCurrentUser(token);
      if (sessionUser.id !== user.id) {
        throw new Error('The active session does not match this profile. Please sign in again.');
      }

      await authApi.verifyCredentials(user.username, values.currentPassword);
      await authApi.updatePassword(user.id, values.newPassword, token);
      setPasswordNotice({
        tone: 'info',
        text: 'DummyJSON accepted the demo password update, but may not persist it. Your current session stays active; a later sign-in may still require your existing demo password.',
      });
      resetPasswordForm();
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    } catch (error) {
      setPasswordNotice({
        tone: 'error',
        text: error instanceof Error ? error.message : 'Could not update your password.',
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const onLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await dispatch(logoutUser()).unwrap();
    } catch {
      setLogoutError('Could not clear the secure session. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const cancelProfileEdit = () => {
    resetProfileForm({firstName: user.firstName, lastName: user.lastName});
    setProfileNotice(null);
    setIsEditing(false);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, {backgroundColor: themeColors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.card,
            {backgroundColor: themeColors.surface, borderColor: themeColors.border},
          ]}>
          <View style={styles.profileHeader}>
            <View style={[styles.avatar, {backgroundColor: themeColors.primary}]}>
              <Text style={[styles.avatarText, {color: themeColors.onPrimary}]}>{initials}</Text>
            </View>
            <View style={styles.profileIdentity}>
              <Text style={[styles.name, {color: themeColors.textPrimary}]}>{fullName}</Text>
              <Text style={[styles.username, {color: themeColors.textSecondary}]}>
                @{user.username}
              </Text>
              {!!user.email && (
                <Text style={[styles.email, {color: themeColors.textSecondary}]}>{user.email}</Text>
              )}
            </View>
          </View>

          <View style={[styles.accountBadge, {backgroundColor: themeColors.badgeBg}]}>
            <Feather name="shield" size={14} color={themeColors.primary} />
            <Text style={[styles.accountBadgeText, {color: themeColors.primary}]}>
              Recipe member
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <SummaryItem
              icon="heart"
              label="Saved recipes"
              value={String(favouriteCount)}
              themeColors={themeColors}
            />
            <SummaryItem
              icon={mode === 'dark' ? 'moon' : 'sun'}
              label="Appearance"
              value={mode === 'dark' ? 'Dark mode' : 'Light mode'}
              themeColors={themeColors}
            />
          </View>
        </View>

        <View
          style={[
            styles.card,
            {backgroundColor: themeColors.surface, borderColor: themeColors.border},
          ]}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleBlock}>
              <Text style={[styles.sectionTitle, {color: themeColors.textPrimary}]}>
                Personal details
              </Text>
              <Text style={[styles.bodyText, {color: themeColors.textSecondary}]}>
                Keep your name up to date.
              </Text>
            </View>
            {!isEditing && (
              <ActionButton
                label="Edit Profile"
                icon="edit-2"
                onPress={() => {
                  setProfileNotice(null);
                  setIsEditing(true);
                }}
                themeColors={themeColors}
                secondary
              />
            )}
          </View>

          {isEditing ? (
            <View style={styles.form}>
              <Controller
                control={profileControl}
                name="firstName"
                render={({field: {onChange, onBlur, value}}) => (
                  <ProfileTextField
                    label="First name"
                    value={value}
                    onChangeText={nextValue => {
                      setProfileNotice(null);
                      onChange(nextValue);
                    }}
                    onBlur={onBlur}
                    error={profileErrors.firstName?.message}
                    autoCapitalize="words"
                  />
                )}
              />
              <Controller
                control={profileControl}
                name="lastName"
                render={({field: {onChange, onBlur, value}}) => (
                  <ProfileTextField
                    label="Last name"
                    value={value}
                    onChangeText={nextValue => {
                      setProfileNotice(null);
                      onChange(nextValue);
                    }}
                    onBlur={onBlur}
                    error={profileErrors.lastName?.message}
                    autoCapitalize="words"
                  />
                )}
              />
              {profileNotice && <NoticeMessage notice={profileNotice} />}
              <View style={styles.buttonRow}>
                <ActionButton
                  label="Cancel"
                  icon="x"
                  onPress={cancelProfileEdit}
                  themeColors={themeColors}
                  secondary
                  disabled={isSavingProfile}
                />
                <ActionButton
                  label={isSavingProfile ? 'Saving...' : 'Save Profile'}
                  icon="check"
                  onPress={handleProfileSubmit(onSaveProfile)}
                  themeColors={themeColors}
                  disabled={isSavingProfile}
                />
              </View>
            </View>
          ) : (
            profileNotice && <NoticeMessage notice={profileNotice} />
          )}
        </View>

        <View
          style={[
            styles.card,
            {backgroundColor: themeColors.surface, borderColor: themeColors.border},
          ]}>
          <View style={styles.sectionTitleBlock}>
            <Text style={[styles.sectionTitle, {color: themeColors.textPrimary}]}>
              Account security
            </Text>
            <Text style={[styles.bodyText, {color: themeColors.textSecondary}]}>
              Verify your current password before requesting a change.
            </Text>
          </View>
          {!isPasswordFormVisible ? (
            <ActionButton
              label="Change Password"
              icon="lock"
              onPress={() => {
                setPasswordNotice(null);
                setShowCurrentPassword(false);
                setShowNewPassword(false);
                setShowConfirmPassword(false);
                setIsPasswordFormVisible(true);
              }}
              themeColors={themeColors}
              secondary
            />
          ) : (
            <View style={styles.form}>
              <Controller
                control={passwordControl}
                name="currentPassword"
                render={({field: {onChange, onBlur, value}}) => (
                  <ProfileTextField
                    label="Current password"
                    value={value}
                    onChangeText={nextValue => {
                      setPasswordNotice(null);
                      onChange(nextValue);
                    }}
                    onBlur={onBlur}
                    error={passwordErrors.currentPassword?.message}
                    secureTextEntry={!showCurrentPassword}
                    onToggleSecure={() => setShowCurrentPassword(current => !current)}
                  />
                )}
              />
              <Controller
                control={passwordControl}
                name="newPassword"
                render={({field: {onChange, onBlur, value}}) => (
                  <ProfileTextField
                    label="New password"
                    value={value}
                    onChangeText={nextValue => {
                      setPasswordNotice(null);
                      onChange(nextValue);
                    }}
                    onBlur={onBlur}
                    error={passwordErrors.newPassword?.message}
                    secureTextEntry={!showNewPassword}
                    onToggleSecure={() => setShowNewPassword(current => !current)}
                  />
                )}
              />
              <Controller
                control={passwordControl}
                name="confirmNewPassword"
                render={({field: {onChange, onBlur, value}}) => (
                  <ProfileTextField
                    label="Confirm new password"
                    value={value}
                    onChangeText={nextValue => {
                      setPasswordNotice(null);
                      onChange(nextValue);
                    }}
                    onBlur={onBlur}
                    error={passwordErrors.confirmNewPassword?.message}
                    secureTextEntry={!showConfirmPassword}
                    onToggleSecure={() => setShowConfirmPassword(current => !current)}
                  />
                )}
              />
              {passwordNotice && <NoticeMessage notice={passwordNotice} />}
              <View style={styles.buttonRow}>
                <ActionButton
                  label="Cancel"
                  icon="x"
                  onPress={() => {
                    resetPasswordForm();
                    setPasswordNotice(null);
                    setShowCurrentPassword(false);
                    setShowNewPassword(false);
                    setShowConfirmPassword(false);
                    setIsPasswordFormVisible(false);
                  }}
                  themeColors={themeColors}
                  secondary
                  disabled={isChangingPassword}
                />
                <ActionButton
                  label={isChangingPassword ? 'Updating...' : 'Update Password'}
                  icon="check"
                  onPress={handlePasswordSubmit(onChangePassword)}
                  themeColors={themeColors}
                  disabled={isChangingPassword}
                />
              </View>
            </View>
          )}
        </View>

        <View
          style={[
            styles.card,
            {backgroundColor: themeColors.surface, borderColor: themeColors.border},
          ]}>
          <Text style={[styles.sectionTitle, {color: themeColors.textPrimary}]}>
            Quick controls
          </Text>
          <ActionButton
            label={`Switch to ${mode === 'dark' ? 'Light' : 'Dark'} Mode`}
            icon={mode === 'dark' ? 'sun' : 'moon'}
            onPress={() => dispatch(toggleTheme())}
            themeColors={themeColors}
            secondary
          />
          <ActionButton
            label="Open Favourites"
            icon="heart"
            onPress={() => navigation.navigate('FavouritesTab')}
            themeColors={themeColors}
            secondary
          />
          <ActionButton
            label={isLoggingOut ? 'Signing Out...' : 'Log Out'}
            icon="log-out"
            onPress={onLogout}
            themeColors={themeColors}
            secondary
            disabled={isLoggingOut}
          />
          {logoutError && <NoticeMessage notice={{tone: 'error', text: logoutError}} />}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SummaryItem({
  icon,
  label,
  value,
  themeColors,
}: {
  icon: string;
  label: string;
  value: string;
  themeColors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <View style={[styles.summaryItem, {backgroundColor: themeColors.badgeNeutralBg}]}>
      <Feather name={icon} size={16} color={themeColors.primary} />
      <Text style={[styles.summaryLabel, {color: themeColors.textSecondary}]}>{label}</Text>
      <Text style={[styles.summaryValue, {color: themeColors.textPrimary}]}>{value}</Text>
    </View>
  );
}

function ProfileTextField({
  label,
  value,
  onChangeText,
  onBlur,
  error,
  autoCapitalize = 'none',
  secureTextEntry,
  onToggleSecure,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  onBlur: () => void;
  error?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  secureTextEntry?: boolean;
  onToggleSecure?: () => void;
}) {
  const {colors: themeColors} = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, {color: themeColors.textPrimary}]}>{label}</Text>
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: themeColors.inputBackground,
            borderColor: error ? themeColors.error : themeColors.border,
          },
        ]}>
        <TextInput
          style={[styles.input, {color: themeColors.textPrimary}]}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={label}
          placeholderTextColor={themeColors.placeholder}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          secureTextEntry={secureTextEntry}
          accessibilityLabel={label}
        />
        {onToggleSecure && (
          <TouchableOpacity
            style={styles.visibilityButton}
            onPress={onToggleSecure}
            accessibilityRole="button"
            accessibilityLabel={secureTextEntry ? `Show ${label.toLowerCase()}` : `Hide ${label.toLowerCase()}`}>
            <Feather
              name={secureTextEntry ? 'eye' : 'eye-off'}
              size={18}
              color={themeColors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {!!error && <Text style={[styles.errorText, {color: themeColors.error}]}>{error}</Text>}
    </View>
  );
}

function ActionButton({
  label,
  icon,
  onPress,
  themeColors,
  secondary = false,
  disabled = false,
}: {
  label: string;
  icon: string;
  onPress: () => void;
  themeColors: ReturnType<typeof useTheme>['colors'];
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.actionButton,
        secondary
          ? {backgroundColor: themeColors.surface, borderColor: themeColors.border}
          : {backgroundColor: themeColors.primary, borderColor: themeColors.primary},
        disabled && styles.disabledButton,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={label}>
      <Feather
        name={icon}
        size={16}
        color={secondary ? themeColors.textPrimary : themeColors.onPrimary}
      />
      <Text
        style={[
          styles.actionButtonText,
          {color: secondary ? themeColors.textPrimary : themeColors.onPrimary},
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function NoticeMessage({notice}: {notice: Notice}) {
  const {colors: themeColors} = useTheme();
  const color =
    notice.tone === 'error'
      ? themeColors.error
      : notice.tone === 'success'
        ? themeColors.success
        : themeColors.textSecondary;
  return (
    <View style={[styles.notice, {backgroundColor: themeColors.badgeNeutralBg}]}>
      <Text style={[styles.noticeText, {color}]}>{notice.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.heading,
    fontSize: 24,
    fontWeight: '700',
  },
  profileIdentity: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    ...typography.heading,
  },
  username: {
    ...typography.caption,
  },
  email: {
    ...typography.caption,
  },
  accountBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  accountBadgeText: {
    ...typography.caption,
    fontWeight: '700',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  summaryItem: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  summaryLabel: {
    ...typography.caption,
    fontSize: 11,
  },
  summaryValue: {
    ...typography.body,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionTitleBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.heading,
  },
  bodyText: {
    ...typography.caption,
    lineHeight: 18,
  },
  form: {
    gap: spacing.sm,
  },
  field: {
    gap: spacing.xs,
  },
  fieldLabel: {
    ...typography.caption,
    fontWeight: '600',
  },
  inputRow: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.md,
    ...typography.body,
  },
  visibilityButton: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...typography.caption,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  actionButtonText: {
    ...typography.caption,
    fontWeight: '700',
    textAlign: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  notice: {
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  noticeText: {
    ...typography.caption,
    lineHeight: 18,
  },
});
