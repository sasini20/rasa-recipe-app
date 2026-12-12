import React, {useEffect, useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type LayoutChangeEvent,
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
  const [isPasswordSuccess, setIsPasswordSuccess] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLogoutConfirmationVisible, setIsLogoutConfirmationVisible] = useState(false);
  const [profileNotice, setProfileNotice] = useState<Notice | null>(null);
  const [passwordNotice, setPasswordNotice] = useState<Notice | null>(null);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const scrollViewRef = useRef<any>(null);
  const layoutY = useRef<Record<string, number>>({});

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
        tone: 'success',
        text: 'Password updated successfully!',
      });
      setIsPasswordSuccess(true);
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

  const closeLogoutConfirmation = () => {
    setIsLogoutConfirmationVisible(false);
  };

  const confirmLogout = () => {
    closeLogoutConfirmation();
    onLogout();
  };

  const closePasswordForm = () => {
    resetPasswordForm();
    setPasswordNotice(null);
    setIsPasswordSuccess(false);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setIsPasswordFormVisible(false);
  };

  const cancelProfileEdit = () => {
    resetProfileForm({firstName: user.firstName, lastName: user.lastName});
    setProfileNotice(null);
    setIsEditing(false);
  };

  const recordLayoutY = (key: string, event: LayoutChangeEvent) => {
    layoutY.current[key] = event.nativeEvent.layout.y;
  };

  const handleFieldFocus = (cardKey: string, formKey: string, fieldKey: string) => {
    setTimeout(() => {
      const targetY =
        (layoutY.current[cardKey] ?? 0) +
        (layoutY.current[formKey] ?? 0) +
        (layoutY.current[fieldKey] ?? 0);
      scrollViewRef.current?.scrollTo({y: Math.max(0, targetY - 80), animated: true});
    }, 150);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, {backgroundColor: themeColors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        ref={scrollViewRef}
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
          ]}
          onLayout={event => recordLayoutY('personalDetailsCard', event)}>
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
            <View
              style={styles.form}
              onLayout={event => recordLayoutY('editProfileForm', event)}>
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
                    onFocus={() =>
                      handleFieldFocus('personalDetailsCard', 'editProfileForm', 'firstName')
                    }
                    onLayout={event => recordLayoutY('firstName', event)}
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
                    onFocus={() =>
                      handleFieldFocus('personalDetailsCard', 'editProfileForm', 'lastName')
                    }
                    onLayout={event => recordLayoutY('lastName', event)}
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
          ]}
          onLayout={event => recordLayoutY('accountSecurityCard', event)}>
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
                setIsPasswordSuccess(false);
                setShowCurrentPassword(false);
                setShowNewPassword(false);
                setShowConfirmPassword(false);
                setIsPasswordFormVisible(true);
              }}
              themeColors={themeColors}
              secondary
            />
          ) : isPasswordSuccess ? (
            <View style={styles.form}>
              <View style={styles.successContainer}>
                <Feather name="check-circle" size={48} color={themeColors.success} />
                <Text style={[styles.successTitle, {color: themeColors.textPrimary}]}>
                  Password Updated
                </Text>
                {passwordNotice && <NoticeMessage notice={passwordNotice} />}
              </View>
              <ActionButton
                label="Done"
                icon="check"
                onPress={closePasswordForm}
                themeColors={themeColors}
              />
            </View>
          ) : (
            <View
              style={styles.form}
              onLayout={event => recordLayoutY('passwordForm', event)}>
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
                    onFocus={() =>
                      handleFieldFocus('accountSecurityCard', 'passwordForm', 'currentPassword')
                    }
                    onLayout={event => recordLayoutY('currentPassword', event)}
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
                    onFocus={() =>
                      handleFieldFocus('accountSecurityCard', 'passwordForm', 'newPassword')
                    }
                    onLayout={event => recordLayoutY('newPassword', event)}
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
                    onFocus={() =>
                      handleFieldFocus('accountSecurityCard', 'passwordForm', 'confirmNewPassword')
                    }
                    onLayout={event => recordLayoutY('confirmNewPassword', event)}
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
                  onPress={closePasswordForm}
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
            onPress={() => setIsLogoutConfirmationVisible(true)}
            themeColors={themeColors}
            secondary
            disabled={isLoggingOut}
          />
          {logoutError && <NoticeMessage notice={{tone: 'error', text: logoutError}} />}
        </View>
      </ScrollView>
      <Modal
        visible={isLogoutConfirmationVisible}
        transparent
        animationType="fade"
        onRequestClose={closeLogoutConfirmation}
        statusBarTranslucent>
        <Pressable
          style={[styles.modalBackdrop, {backgroundColor: themeColors.overlay}]}
          onPress={closeLogoutConfirmation}>
          <Pressable
            style={[
              styles.confirmationCard,
              {backgroundColor: themeColors.surfaceElevated, borderColor: themeColors.border},
            ]}
            onPress={event => event.stopPropagation()}
            accessibilityViewIsModal>
            <Text style={[styles.confirmationTitle, {color: themeColors.textPrimary}]}>
              Log Out
            </Text>
            <Text style={[styles.confirmationMessage, {color: themeColors.textSecondary}]}>
              Are you sure you want to log out of your account?
            </Text>
            <View style={styles.confirmationActions}>
              <TouchableOpacity
                style={[
                  styles.confirmationButton,
                  styles.cancelConfirmationButton,
                  {backgroundColor: themeColors.surface, borderColor: themeColors.border},
                ]}
                onPress={closeLogoutConfirmation}
                accessibilityRole="button"
                accessibilityLabel="Cancel">
                <Text style={[styles.confirmationButtonText, {color: themeColors.textPrimary}]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.confirmationButton,
                  {backgroundColor: themeColors.error, borderColor: themeColors.error},
                ]}
                onPress={confirmLogout}
                accessibilityRole="button"
                accessibilityLabel="Confirm Log Out">
                <Text style={[styles.confirmationButtonText, {color: themeColors.background}]}>
                  Log Out
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  onFocus,
  onLayout,
  error,
  autoCapitalize = 'none',
  secureTextEntry,
  onToggleSecure,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  onBlur: () => void;
  onFocus?: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  error?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  secureTextEntry?: boolean;
  onToggleSecure?: () => void;
}) {
  const {colors: themeColors} = useTheme();
  return (
    <View style={styles.field} onLayout={onLayout}>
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
          onFocus={onFocus}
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
              name={secureTextEntry ? 'eye-off' : 'eye'}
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
    paddingBottom: spacing.xl + 180,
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
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  confirmationCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  confirmationTitle: {
    ...typography.heading,
    fontSize: 22,
    fontWeight: '700',
  },
  confirmationMessage: {
    ...typography.body,
    lineHeight: 22,
  },
  confirmationActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  confirmationButton: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  cancelConfirmationButton: {
    borderWidth: 1,
  },
  confirmationButtonText: {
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
  successContainer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  successTitle: {
    ...typography.heading,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
});
