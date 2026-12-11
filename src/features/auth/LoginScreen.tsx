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
import Feather from 'react-native-vector-icons/Feather';
import {zodResolver} from '@hookform/resolvers/zod';
import type {AuthStackScreenProps} from '../../app/navigation/types';
import {loginUser, clearError} from './authSlice';
import {loginSchema, type LoginFormData} from './schema';
import {toggleTheme} from '../../features/theme/themeSlice';
import {radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../../app/hooks';

type FocusedField = 'username' | 'password' | null;

export function LoginScreen({navigation}: AuthStackScreenProps<'Login'>) {
  const dispatch = useAppDispatch();
  const {isSubmitting, error} = useAppSelector(state => state.auth);
  const {mode, colors: themeColors} = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<FocusedField>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = (data: LoginFormData) => {
    dispatch(loginUser(data));
  };

  const handleToggleTheme = () => {
    dispatch(toggleTheme());
  };

  const handleFillDemo = () => {
    dispatch(clearError());
    setValue('username', 'emilys', {shouldValidate: true});
    setValue('password', 'emilyspass', {shouldValidate: true});
  };

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const getFieldBorderColor = (field: 'username' | 'password', hasError: boolean) => {
    if (hasError) {
      return themeColors.error;
    }
    if (focusedField === field) {
      return themeColors.primary;
    }
    return themeColors.border;
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, {backgroundColor: themeColors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.brandHeader}>
            <View
              style={[
                styles.heroBanner,
                {
                  backgroundColor: themeColors.surfaceElevated,
                  borderColor: themeColors.border,
                },
              ]}
            >
              <View style={[styles.brandIconContainer, {backgroundColor: themeColors.badgeBg}]}>
                <Feather name="coffee" size={26} color={themeColors.primary} />
              </View>
              <View style={styles.brandCopy}>
                <Text style={[styles.brandTitle, {color: themeColors.textPrimary}]}>
                  Ceylon Spice
                </Text>
                <Text style={[styles.brandTagline, {color: themeColors.textSecondary}]}>
                  Discover something delicious
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[
                styles.themeToggle,
                {
                  backgroundColor: themeColors.surface,
                  borderColor: themeColors.border,
                },
              ]}
              onPress={handleToggleTheme}
              accessibilityRole="button"
              accessibilityLabel={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
            >
              <Feather
                name={mode === 'dark' ? 'sun' : 'moon'}
                size={20}
                color={themeColors.primary}
              />
            </TouchableOpacity>
          </View>
          <Text style={[styles.title, {color: themeColors.textPrimary}]}>Welcome Back</Text>
          <Text style={[styles.subtitle, {color: themeColors.textSecondary}]}>
            Sign in to explore curated recipes & save favourites
          </Text>
        </View>

        <View
          style={[
            styles.formCard,
            {
              backgroundColor: themeColors.surface,
              borderColor: themeColors.border,
              shadowColor: themeColors.textPrimary,
            },
          ]}
        >
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.label, {color: themeColors.textSecondary}]}>Username</Text>
              <Controller
                control={control}
                name="username"
                render={({field: {onChange, onBlur, value}}) => (
                  <View
                    style={[
                      styles.inputWrapper,
                      (Boolean(errors.username) || focusedField === 'username') &&
                        styles.inputWrapperActive,
                      {
                        backgroundColor: themeColors.inputBackground,
                        borderColor: getFieldBorderColor('username', Boolean(errors.username)),
                      },
                    ]}
                  >
                    <Feather
                      name="user"
                      size={18}
                      color={
                        errors.username
                          ? themeColors.error
                          : focusedField === 'username'
                          ? themeColors.primary
                          : themeColors.textSecondary
                      }
                      style={styles.leadingIcon}
                    />
                    <TextInput
                      style={[styles.inputField, {color: themeColors.textPrimary}]}
                      accessibilityLabel="Username"
                      placeholder="Enter your username"
                      placeholderTextColor={themeColors.placeholder}
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="next"
                      value={value}
                      onFocus={() => setFocusedField('username')}
                      onChangeText={text => {
                        dispatch(clearError());
                        onChange(text);
                      }}
                      onBlur={() => {
                        setFocusedField(null);
                        onBlur();
                      }}
                    />
                  </View>
                )}
              />
              {errors.username && (
                <View style={styles.inlineErrorRow}>
                  <Feather name="alert-circle" size={14} color={themeColors.error} />
                  <Text style={[styles.errorText, {color: themeColors.error}]}>
                    {errors.username.message}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, {color: themeColors.textSecondary}]}>Password</Text>
              <Controller
                control={control}
                name="password"
                render={({field: {onChange, onBlur, value}}) => (
                  <View
                    style={[
                      styles.inputWrapper,
                      (Boolean(errors.password) || focusedField === 'password') &&
                        styles.inputWrapperActive,
                      {
                        backgroundColor: themeColors.inputBackground,
                        borderColor: getFieldBorderColor('password', Boolean(errors.password)),
                      },
                    ]}
                  >
                    <Feather
                      name="lock"
                      size={18}
                      color={
                        errors.password
                          ? themeColors.error
                          : focusedField === 'password'
                          ? themeColors.primary
                          : themeColors.textSecondary
                      }
                      style={styles.leadingIcon}
                    />
                    <TextInput
                      style={[styles.inputField, {color: themeColors.textPrimary}]}
                      accessibilityLabel="Password"
                      placeholder="Enter your password"
                      placeholderTextColor={themeColors.placeholder}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      returnKeyType="done"
                      value={value}
                      onFocus={() => setFocusedField('password')}
                      onChangeText={text => {
                        dispatch(clearError());
                        onChange(text);
                      }}
                      onBlur={() => {
                        setFocusedField(null);
                        onBlur();
                      }}
                    />
                    <TouchableOpacity
                      style={styles.eyeIcon}
                      onPress={() => setShowPassword(!showPassword)}
                      accessibilityRole="button"
                      accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                      hitSlop={{top: 4, bottom: 4, left: 4, right: 4}}
                    >
                      <Feather
                        name={showPassword ? 'eye-off' : 'eye'}
                        size={20}
                        color={themeColors.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.password && (
                <View style={styles.inlineErrorRow}>
                  <Feather name="alert-circle" size={14} color={themeColors.error} />
                  <Text style={[styles.errorText, {color: themeColors.error}]}>
                    {errors.password.message}
                  </Text>
                </View>
              )}
            </View>

            {error && (
              <View
                style={[
                  styles.apiErrorBanner,
                  {
                    backgroundColor: `${themeColors.error}15`,
                    borderColor: `${themeColors.error}40`,
                  },
                ]}
              >
                <Feather name="alert-triangle" size={16} color={themeColors.error} />
                <Text style={[styles.apiErrorText, {color: themeColors.error}]}>{error}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.submitButton,
                {backgroundColor: themeColors.primary},
                isSubmitting && styles.submitButtonDisabled,
              ]}
              onPress={() => handleSubmit(onSubmit)()}
              disabled={isSubmitting}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={isSubmitting ? 'Signing in' : 'Sign in'}
            >
              <Text style={[styles.submitButtonText, {color: themeColors.onPrimary}]}>
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.registerLink}
              onPress={() => navigation.navigate('Register')}
              accessibilityRole="button"
              accessibilityLabel="Create an account"
            >
              <Text style={[styles.registerText, {color: themeColors.textSecondary}]}>
                Don't have an account?{' '}
                <Text style={[styles.registerLinkText, {color: themeColors.primary}]}>
                  Register
                </Text>
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.helperNote,
                {
                  backgroundColor: themeColors.badgeBg,
                  borderColor: `${themeColors.primary}30`,
                },
              ]}
              onPress={handleFillDemo}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Fill demo credentials"
            >
              <View style={styles.helperHeader}>
                <Feather name="info" size={15} color={themeColors.primary} />
                <Text style={[styles.helperNoteTitle, {color: themeColors.textPrimary}]}>
                  Demo Account (Tap to fill)
                </Text>
              </View>
              <Text style={[styles.helperNoteText, {color: themeColors.textSecondary}]}>
                Username: emilys • Password: emilyspass
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  header: {
    marginBottom: spacing.lg,
  },
  brandHeader: {
    marginBottom: spacing.md,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginRight: MIN_TOUCH_TARGET + spacing.sm,
  },
  brandCopy: {
    flex: 1,
  },
  brandIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  brandTitle: {
    ...typography.heading,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  brandTagline: {
    ...typography.caption,
    flexShrink: 1,
  },
  themeToggle: {
    position: 'absolute',
    top: 0,
    right: 0,
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
  },
  formCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    ...Platform.select({
      ios: {
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  form: {
    gap: spacing.md,
  },
  inputGroup: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: Math.max(MIN_TOUCH_TARGET, 50),
    borderRadius: radius.md,
    borderWidth: 1,
  },
  inputWrapperActive: {
    borderWidth: 1.5,
  },
  leadingIcon: {
    marginLeft: spacing.md,
  },
  inputField: {
    flex: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    ...typography.body,
  },
  eyeIcon: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inlineErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  errorText: {
    ...typography.caption,
    flex: 1,
  },
  apiErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  apiErrorText: {
    ...typography.caption,
    flex: 1,
    fontWeight: '500',
  },
  submitButton: {
    minHeight: Math.max(MIN_TOUCH_TARGET, 50),
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    ...typography.body,
    fontWeight: '700',
  },
  registerLink: {
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
  },
  registerText: {
    ...typography.body,
  },
  registerLinkText: {
    fontWeight: '700',
  },
  helperNote: {
    minHeight: MIN_TOUCH_TARGET,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
  },
  helperHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  helperNoteTitle: {
    ...typography.caption,
    fontWeight: '700',
  },
  helperNoteText: {
    ...typography.caption,
  },
});
