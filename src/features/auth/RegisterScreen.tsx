import React, {useEffect, useRef, useState} from 'react';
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
  type LayoutChangeEvent,
} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import {zodResolver} from '@hookform/resolvers/zod';
import type {AuthStackScreenProps} from '../../app/navigation/types';
import {registerUser, clearError} from './authSlice';
import {registerSchema, type RegisterFormData} from './schema';
import {radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../../app/hooks';

type FocusedField = 'firstName' | 'lastName' | 'username' | 'email' | 'password' | null;

export function RegisterScreen({navigation}: AuthStackScreenProps<'Register'>) {
  const dispatch = useAppDispatch();
  const {isSubmitting, error} = useAppSelector(state => state.auth);
  const {colors: themeColors} = useTheme();
  const insets = useSafeAreaInsets();
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<FocusedField>(null);
  const scrollViewRef = useRef<any>(null);
  const layoutY = useRef<Record<string, number>>({});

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
      await dispatch(registerUser(data));
      Alert.alert('Registration Successful', 'You can now sign in with your credentials.', [
        {text: 'OK', onPress: () => navigation.navigate('Login')},
      ]);
    } catch {
      // API error message is stored in Redux auth.error and displayed inline.
    }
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

  const recordLayoutY = (key: string, event: LayoutChangeEvent) => {
    layoutY.current[key] = event.nativeEvent.layout.y;
  };

  const handleFieldFocus = (layoutKeys: string[]) => {
    setTimeout(() => {
      const targetY = layoutKeys.reduce((total, key) => total + (layoutY.current[key] ?? 0), 0);
      scrollViewRef.current?.scrollTo({y: Math.max(0, targetY - 80), animated: true});
    }, 150);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, {backgroundColor: themeColors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={[
          styles.scrollContent,
          {paddingBottom: insets.bottom + spacing.xl + 180},
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Centered Brand Header */}
        <View style={styles.brandHeader}>
          <View style={[styles.brandEmblem, {backgroundColor: `${themeColors.primary}15`}]}>
            <Feather name="award" size={28} color={themeColors.primary} />
          </View>
          <Text style={[styles.brandTitle, {color: themeColors.textPrimary}]}>Ceylon Spice</Text>
          <Text style={[styles.brandTagline, {color: themeColors.textSecondary}]}>
            Authentic Sri Lankan & Global Recipes
          </Text>
        </View>

        {/* Section Heading */}
        <Text style={[styles.sectionTitle, {color: themeColors.textPrimary}]}>Create Account</Text>

        {/* Refined Form Card */}
        <View
          style={[
            styles.formCard,
            {
              backgroundColor: themeColors.surface,
              borderColor: themeColors.border,
              shadowColor: themeColors.textPrimary,
            },
          ]}
          onLayout={event => recordLayoutY('formCard', event)}
        >
          <View style={styles.form} onLayout={event => recordLayoutY('registrationForm', event)}>
            <View style={styles.row} onLayout={event => recordLayoutY('nameRow', event)}>
              <View
                style={[styles.inputGroup, styles.halfWidth]}
                onLayout={event => recordLayoutY('firstNameGroup', event)}>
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
                      onLayout={event => recordLayoutY('firstName', event)}
                    >
                      <TextInput
                        style={[styles.compactInputField, {color: themeColors.textPrimary}]}
                        accessibilityLabel="First name"
                        placeholder="First name"
                        placeholderTextColor={themeColors.placeholder}
                        autoCapitalize="words"
                        value={value}
                        onFocus={() => {
                          setFocusedField('firstName');
                          handleFieldFocus([
                            'formCard',
                            'registrationForm',
                            'nameRow',
                            'firstNameGroup',
                            'firstName',
                          ]);
                        }}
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

              <View
                style={[styles.inputGroup, styles.halfWidth]}
                onLayout={event => recordLayoutY('lastNameGroup', event)}>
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
                      onLayout={event => recordLayoutY('lastName', event)}
                    >
                      <TextInput
                        style={[styles.compactInputField, {color: themeColors.textPrimary}]}
                        accessibilityLabel="Last name"
                        placeholder="Last name"
                        placeholderTextColor={themeColors.placeholder}
                        autoCapitalize="words"
                        value={value}
                        onFocus={() => {
                          setFocusedField('lastName');
                          handleFieldFocus([
                            'formCard',
                            'registrationForm',
                            'nameRow',
                            'lastNameGroup',
                            'lastName',
                          ]);
                        }}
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

            <View
              style={styles.inputGroup}
              onLayout={event => recordLayoutY('usernameGroup', event)}>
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
                    onLayout={event => recordLayoutY('username', event)}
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
                      onFocus={() => {
                        setFocusedField('username');
                        handleFieldFocus([
                          'formCard',
                          'registrationForm',
                          'usernameGroup',
                          'username',
                        ]);
                      }}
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

            <View
              style={styles.inputGroup}
              onLayout={event => recordLayoutY('emailGroup', event)}>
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
                    onLayout={event => recordLayoutY('email', event)}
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
                      onFocus={() => {
                        setFocusedField('email');
                        handleFieldFocus(['formCard', 'registrationForm', 'emailGroup', 'email']);
                      }}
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

            <View
              style={styles.inputGroup}
              onLayout={event => recordLayoutY('passwordGroup', event)}>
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
                    onLayout={event => recordLayoutY('password', event)}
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
                      onFocus={() => {
                        setFocusedField('password');
                        handleFieldFocus([
                          'formCard',
                          'registrationForm',
                          'passwordGroup',
                          'password',
                        ]);
                      }}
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
                        name={showPassword ? 'eye' : 'eye-off'}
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  brandEmblem: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  brandTitle: {
    ...typography.heading,
    fontSize: 26,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  brandTagline: {
    ...typography.caption,
    textAlign: 'center',
  },
  sectionTitle: {
    ...typography.title,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  formCard: {
    borderRadius: 20,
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
    gap: 12,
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
    height: MIN_TOUCH_TARGET,
    borderRadius: 14,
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
    height: MIN_TOUCH_TARGET,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xs,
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
