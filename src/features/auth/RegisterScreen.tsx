import React, {useEffect, useState} from 'react';
import {
  Alert,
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
import {registerUser, clearError} from './authSlice';
import {registerSchema, type RegisterFormData} from './schema';
import {toggleTheme} from '../../features/theme/themeSlice';
import {radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../../app/hooks';

type FocusedField = 'firstName' | 'lastName' | 'username' | 'email' | 'password' | null;

export function RegisterScreen({navigation}: AuthStackScreenProps<'Register'>) {
  const dispatch = useAppDispatch();
  const {isSubmitting, error} = useAppSelector(state => state.auth);
  const {mode, colors: themeColors} = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<FocusedField>(null);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await dispatch(registerUser(data)).unwrap();
      Alert.alert('Registration Successful', 'You can now sign in with your credentials.', [
        {text: 'OK', onPress: () => navigation.navigate('Login')},
      ]);
    } catch {
      // API error message is stored in Redux auth.error and displayed inline.
    }
  };

  const handleToggleTheme = () => {
    dispatch(toggleTheme());
  };

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const getFieldBorderColor = (field: Exclude<FocusedField, null>, hasError: boolean) => {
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
                <Feather name="coffee" size={24} color={themeColors.primary} />
              </View>
              <View style={styles.brandCopy}>
                <Text style={[styles.brandTitle, {color: themeColors.textPrimary}]}>
                  Ceylon Spice
                </Text>
                <Text style={[styles.brandTagline, {color: themeColors.textSecondary}]}>
                  Join our culinary community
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
          <Text style={[styles.title, {color: themeColors.textPrimary}]}>Create Account</Text>
          <Text style={[styles.subtitle, {color: themeColors.textSecondary}]}>
            Sign up to discover and save your favourite dishes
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
            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={[styles.label, {color: themeColors.textSecondary}]}>First Name</Text>
                <Controller
                  control={control}
                  name="firstName"
                  render={({field: {onChange, onBlur, value}}) => (
                    <View
                      style={[
                        styles.inputWrapper,
                        (Boolean(errors.firstName) || focusedField === 'firstName') &&
                          styles.inputWrapperActive,
                        {
                          backgroundColor: themeColors.inputBackground,
                          borderColor: getFieldBorderColor('firstName', Boolean(errors.firstName)),
                        },
                      ]}
                    >
                      <TextInput
                        style={[styles.compactInputField, {color: themeColors.textPrimary}]}
                        accessibilityLabel="First name"
                        placeholder="First name"
                        placeholderTextColor={themeColors.placeholder}
                        autoCapitalize="words"
                        value={value}
                        onFocus={() => setFocusedField('firstName')}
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
                {errors.firstName && (
                  <View style={styles.inlineErrorRow}>
                    <Feather name="alert-circle" size={13} color={themeColors.error} />
                    <Text style={[styles.errorText, {color: themeColors.error}]}>
                      {errors.firstName.message}
                    </Text>
                  </View>
                )}
              </View>

              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={[styles.label, {color: themeColors.textSecondary}]}>Last Name</Text>
                <Controller
                  control={control}
                  name="lastName"
                  render={({field: {onChange, onBlur, value}}) => (
                    <View
                      style={[
                        styles.inputWrapper,
                        (Boolean(errors.lastName) || focusedField === 'lastName') &&
                          styles.inputWrapperActive,
                        {
                          backgroundColor: themeColors.inputBackground,
                          borderColor: getFieldBorderColor('lastName', Boolean(errors.lastName)),
                        },
                      ]}
                    >
                      <TextInput
                        style={[styles.compactInputField, {color: themeColors.textPrimary}]}
                        accessibilityLabel="Last name"
                        placeholder="Last name"
                        placeholderTextColor={themeColors.placeholder}
                        autoCapitalize="words"
                        value={value}
                        onFocus={() => setFocusedField('lastName')}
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
                {errors.lastName && (
                  <View style={styles.inlineErrorRow}>
                    <Feather name="alert-circle" size={13} color={themeColors.error} />
                    <Text style={[styles.errorText, {color: themeColors.error}]}>
                      {errors.lastName.message}
                    </Text>
                  </View>
                )}
              </View>
            </View>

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
                      placeholder="Choose a username"
                      placeholderTextColor={themeColors.placeholder}
                      autoCapitalize="none"
                      autoCorrect={false}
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
              <Text style={[styles.label, {color: themeColors.textSecondary}]}>Email</Text>
              <Controller
                control={control}
                name="email"
                render={({field: {onChange, onBlur, value}}) => (
                  <View
                    style={[
                      styles.inputWrapper,
                      (Boolean(errors.email) || focusedField === 'email') &&
                        styles.inputWrapperActive,
                      {
                        backgroundColor: themeColors.inputBackground,
                        borderColor: getFieldBorderColor('email', Boolean(errors.email)),
                      },
                    ]}
                  >
                    <Feather
                      name="mail"
                      size={18}
                      color={
                        errors.email
                          ? themeColors.error
                          : focusedField === 'email'
                          ? themeColors.primary
                          : themeColors.textSecondary
                      }
                      style={styles.leadingIcon}
                    />
                    <TextInput
                      style={[styles.inputField, {color: themeColors.textPrimary}]}
                      accessibilityLabel="Email"
                      placeholder="Enter your email"
                      placeholderTextColor={themeColors.placeholder}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="email-address"
                      value={value}
                      onFocus={() => setFocusedField('email')}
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
              {errors.email && (
                <View style={styles.inlineErrorRow}>
                  <Feather name="alert-circle" size={14} color={themeColors.error} />
                  <Text style={[styles.errorText, {color: themeColors.error}]}>
                    {errors.email.message}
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
                      placeholder="Create a password (min 6 chars)"
                      placeholderTextColor={themeColors.placeholder}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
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
              accessibilityLabel={isSubmitting ? 'Creating account' : 'Create account'}
            >
              <Text style={[styles.submitButtonText, {color: themeColors.onPrimary}]}>
                {isSubmitting ? 'Creating account...' : 'Create Account'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.loginLink}
              onPress={() => navigation.navigate('Login')}
              accessibilityRole="button"
              accessibilityLabel="Sign in"
            >
              <Text style={[styles.loginText, {color: themeColors.textSecondary}]}>
                Already have an account?{' '}
                <Text style={[styles.loginLinkText, {color: themeColors.primary}]}>Sign In</Text>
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
    padding: spacing.md,
    justifyContent: 'center',
  },
  header: {
    marginBottom: spacing.md,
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
    padding: spacing.md,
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
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfWidth: {
    flex: 1,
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
  compactInputField: {
    flex: 1,
    paddingHorizontal: spacing.md,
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
  loginLink: {
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
  },
  loginText: {
    ...typography.body,
  },
  loginLinkText: {
    fontWeight: '700',
  },
});
