import React, {useEffect} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import Feather from 'react-native-vector-icons/Feather';
import {zodResolver} from '@hookform/resolvers/zod';
import type {AuthStackScreenProps} from '../../app/navigation/types';
import {registerUser, clearError} from './authSlice';
import {registerSchema, type RegisterFormData} from './schema';
import {toggleTheme} from '../../features/theme/themeSlice';
import {colors, radius, spacing, typography, MIN_TOUCH_TARGET, useTheme} from '../../shared/theme';
import {useAppDispatch, useAppSelector} from '../../app/hooks';

export function RegisterScreen({navigation}: AuthStackScreenProps<'Register'>) {
  const dispatch = useAppDispatch();
  const {isSubmitting, error} = useAppSelector(state => state.auth);
  const {mode, colors: themeColors} = useTheme();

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

  const onSubmit = (data: RegisterFormData) => {
    dispatch(registerUser(data)).unwrap().then(() => {
      Alert.alert('Registration Successful', 'You can now sign in with your credentials.', [
        {text: 'OK', onPress: () => navigation.navigate('Login')},
      ]);
    });
  };

  const [showPassword, setShowPassword] = React.useState(false);

  const handleToggleTheme = () => {
    dispatch(toggleTheme());
  };

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  return (
    <KeyboardAvoidingView
      style={[styles.container, {backgroundColor: themeColors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.brandHeader}>
            <View style={[styles.brandIconContainer, {backgroundColor: `${themeColors.primary}15`}]}>
              <Feather name="award" size={32} color={themeColors.primary} />
            </View>
            <Text style={[styles.brandTitle, {color: themeColors.primary}]}>Ceylon Spice</Text>
            <Text style={[styles.brandTagline, {color: themeColors.textSecondary}]}>Discover authentic Sri Lankan & global recipes</Text>
            <TouchableOpacity
              style={styles.themeToggle}
              onPress={handleToggleTheme}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Feather name={mode === 'dark' ? 'sun' : 'moon'} size={20} color={themeColors.textSecondary} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.title, {color: themeColors.textPrimary}]}>Create Account</Text>
          <Text style={[styles.subtitle, {color: themeColors.textSecondary}]}>Sign up to get started</Text>
        </View>

        <View style={[styles.formCard, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}>
          <View style={styles.form}>
          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, {color: themeColors.textSecondary}]}>First Name</Text>
              <Controller
                control={control}
                name="firstName"
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={[styles.input, {backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.textPrimary}]}
                    placeholder="First name"
                    placeholderTextColor={themeColors.textSecondary}
                    autoCapitalize="words"
                    value={value}
                    onChangeText={text => {
                      dispatch(clearError());
                      onChange(text);
                    }}
                    onBlur={onBlur}
                  />
                )}
              />
              {errors.firstName && (
                <Text style={[styles.errorText, {color: themeColors.error}]}>{errors.firstName.message}</Text>
              )}
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={[styles.label, {color: themeColors.textSecondary}]}>Last Name</Text>
              <Controller
                control={control}
                name="lastName"
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={[styles.input, {backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.textPrimary}]}
                    placeholder="Last name"
                    placeholderTextColor={themeColors.textSecondary}
                    autoCapitalize="words"
                    value={value}
                    onChangeText={text => {
                      dispatch(clearError());
                      onChange(text);
                    }}
                    onBlur={onBlur}
                  />
                )}
              />
              {errors.lastName && (
                <Text style={[styles.errorText, {color: themeColors.error}]}>{errors.lastName.message}</Text>
              )}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, {color: themeColors.textSecondary}]}>Username</Text>
            <Controller
              control={control}
              name="username"
              render={({field: {onChange, onBlur, value}}) => (
                <TextInput
                  style={[styles.input, {backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.textPrimary}]}
                  placeholder="Choose a username"
                  placeholderTextColor={themeColors.textSecondary}
                  autoCapitalize="none"
                  value={value}
                  onChangeText={text => {
                    dispatch(clearError());
                    onChange(text);
                  }}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.username && (
              <Text style={[styles.errorText, {color: themeColors.error}]}>{errors.username.message}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, {color: themeColors.textSecondary}]}>Email</Text>
            <Controller
              control={control}
              name="email"
              render={({field: {onChange, onBlur, value}}) => (
                <TextInput
                  style={[styles.input, {backgroundColor: themeColors.surface, borderColor: themeColors.border, color: themeColors.textPrimary}]}
                  placeholder="Enter your email"
                  placeholderTextColor={themeColors.textSecondary}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={value}
                  onChangeText={text => {
                    dispatch(clearError());
                    onChange(text);
                  }}
                  onBlur={onBlur}
                />
              )}
            />
            {errors.email && (
              <Text style={[styles.errorText, {color: themeColors.error}]}>{errors.email.message}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, {color: themeColors.textSecondary}]}>Password</Text>
            <Controller
              control={control}
              name="password"
              render={({field: {onChange, onBlur, value}}) => (
                <View style={[styles.passwordContainer, {backgroundColor: themeColors.surface, borderColor: themeColors.border}]}>
                  <TextInput
                    style={[styles.passwordInput, {color: themeColors.textPrimary}]}
                    placeholder="Create a password"
                    placeholderTextColor={themeColors.textSecondary}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    value={value}
                    onChangeText={text => {
                      dispatch(clearError());
                      onChange(text);
                    }}
                    onBlur={onBlur}
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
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
              <Text style={[styles.errorText, {color: themeColors.error}]}>{errors.password.message}</Text>
            )}
          </View>

          {error && <Text style={[styles.apiErrorText, {color: themeColors.error, backgroundColor: `${themeColors.error}10`}]}>{error}</Text>}

          <TouchableOpacity
            style={[styles.submitButton, {backgroundColor: themeColors.primary}, isSubmitting && styles.submitButtonDisabled]}
            onPress={() => handleSubmit(onSubmit)()}
            disabled={isSubmitting}>
            {isSubmitting ? (
              <Text style={styles.submitButtonText}>Creating account...</Text>
            ) : (
              <Text style={styles.submitButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.loginText, {color: themeColors.textSecondary}]}>
              Already have an account? <Text style={[styles.loginLinkText, {color: themeColors.primary}]}>Sign In</Text>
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
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  header: {
    marginBottom: spacing.xl,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  brandIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${colors.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  brandTitle: {
    ...typography.title,
    color: colors.primary,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  brandTagline: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  themeToggle: {
    position: 'absolute',
    top: 0,
    right: 0,
    height: MIN_TOUCH_TARGET,
    width: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.title,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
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
    gap: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfWidth: {
    flex: 1,
  },
  inputGroup: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  input: {
    height: Math.max(MIN_TOUCH_TARGET, 48),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    ...typography.body,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: Math.max(MIN_TOUCH_TARGET, 48),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: spacing.md,
    color: colors.textPrimary,
    ...typography.body,
  },
  eyeIcon: {
    paddingHorizontal: spacing.md,
    height: MIN_TOUCH_TARGET,
    justifyContent: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
  apiErrorText: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    padding: spacing.sm,
    backgroundColor: `${colors.error}10`,
    borderRadius: radius.sm,
  },
  submitButton: {
    height: Math.max(MIN_TOUCH_TARGET, 48),
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    ...typography.body,
    color: colors.surface,
    fontWeight: '600',
  },
  loginLink: {
    alignItems: 'center',
    height: MIN_TOUCH_TARGET,
    justifyContent: 'center',
  },
  loginText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  loginLinkText: {
    color: colors.primary,
    fontWeight: '600',
  },
});