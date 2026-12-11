import {configureStore} from '@reduxjs/toolkit';
import authReducer, {
  clearError,
  loginUser,
  logoutUser,
  registerUser,
  restoreSession,
  updateProfile,
} from '../authSlice';
import {
  changePasswordSchema,
  editProfileSchema,
  loginSchema,
  registerSchema,
} from '../schema';
import * as authApi from '../authApi';
import * as secureToken from '../secureToken';
import * as profileStorage from '../profileStorage';
import favouritesReducer from '../../favourites/favouritesSlice';
import themeReducer from '../../theme/themeSlice';
import {recipesApi} from '../../recipes/recipesApi';

// Mock authApi
jest.mock('../authApi');
jest.mock('../secureToken');
jest.mock('../profileStorage');

describe('auth validation schemas', () => {
  describe('editProfileSchema', () => {
    it('trims valid names before saving', () => {
      const result = editProfileSchema.safeParse({
        firstName: '  Ada ',
        lastName: ' Lovelace  ',
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({firstName: 'Ada', lastName: 'Lovelace'});
      }
    });

    it('rejects blank and excessively long names', () => {
      expect(editProfileSchema.safeParse({firstName: '   ', lastName: 'Lovelace'}).success).toBe(
        false,
      );
      expect(
        editProfileSchema.safeParse({firstName: 'A'.repeat(41), lastName: 'Lovelace'}).success,
      ).toBe(false);
    });
  });

  describe('changePasswordSchema', () => {
    const validPasswordChange = {
      currentPassword: 'current-password',
      newPassword: 'new-password-123',
      confirmNewPassword: 'new-password-123',
    };

    it('accepts a different matching password', () => {
      expect(changePasswordSchema.safeParse(validPasswordChange).success).toBe(true);
    });

    it('rejects a password that matches the current password or confirmation', () => {
      expect(
        changePasswordSchema.safeParse({
          ...validPasswordChange,
          newPassword: validPasswordChange.currentPassword,
          confirmNewPassword: validPasswordChange.currentPassword,
        }).success,
      ).toBe(false);
      expect(
        changePasswordSchema.safeParse({
          ...validPasswordChange,
          confirmNewPassword: 'different-password',
        }).success,
      ).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('should pass with valid login data', () => {
      const validData = {
        username: 'testuser',
        password: 'password123',
      };
      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should fail with empty username', () => {
      const invalidData = {
        username: '',
        password: 'password123',
      };
      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Username is required');
      }
    });

    it('should fail with password shorter than 6 characters', () => {
      const invalidData = {
        username: 'testuser',
        password: '12345',
      };
      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Password must be at least 6 characters');
      }
    });

    it('should fail with empty password', () => {
      const invalidData = {
        username: 'testuser',
        password: '',
      };
      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('should pass with valid register data', () => {
      const validData = {
        firstName: 'John',
        lastName: 'Doe',
        username: 'johndoe',
        email: 'john@example.com',
        password: 'password123',
      };
      const result = registerSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should fail with empty first name', () => {
      const invalidData = {
        firstName: '',
        lastName: 'Doe',
        username: 'johndoe',
        email: 'john@example.com',
        password: 'password123',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('First name is required');
      }
    });

    it('should fail with empty last name', () => {
      const invalidData = {
        firstName: 'John',
        lastName: '',
        username: 'johndoe',
        email: 'john@example.com',
        password: 'password123',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Last name is required');
      }
    });

    it('should fail with username shorter than 3 characters', () => {
      const invalidData = {
        firstName: 'John',
        lastName: 'Doe',
        username: 'ab',
        email: 'john@example.com',
        password: 'password123',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Username must be at least 3 characters');
      }
    });

    it('should fail with invalid email', () => {
      const invalidData = {
        firstName: 'John',
        lastName: 'Doe',
        username: 'johndoe',
        email: 'invalid-email',
        password: 'password123',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Please enter a valid email address');
      }
    });

    it('should fail with password shorter than 6 characters', () => {
      const invalidData = {
        firstName: 'John',
        lastName: 'Doe',
        username: 'johndoe',
        email: 'john@example.com',
        password: '12345',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Password must be at least 6 characters');
      }
    });
  });
});

describe('authSlice', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (profileStorage.loadProfileOverride as jest.Mock).mockReturnValue(null);
    (profileStorage.saveProfileOverride as jest.Mock).mockImplementation(() => undefined);
  });

  const mockAuthUser = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    image: 'https://example.com/image.jpg',
  };

  it('should have correct initial state', () => {
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    const state = store.getState().auth;
    expect(state.user).toBeNull();
    expect(state.isRestoring).toBe(true);
    expect(state.isSubmitting).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should clear error', () => {
    const store = configureStore({
      reducer: {auth: authReducer},
      preloadedState: {
        auth: {
          user: null,
          isRestoring: false,
          isSubmitting: false,
          error: 'Test error',
        },
      },
    });
    
    store.dispatch(clearError());
    const state = store.getState().auth;
    expect(state.error).toBeNull();
  });

  it('should handle restoreSession pending/fulfilled', async () => {
    (secureToken.getToken as jest.Mock).mockResolvedValue('test-token');
    (authApi.getCurrentUser as jest.Mock).mockResolvedValue(mockAuthUser);
    
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    
    await store.dispatch(restoreSession());
    const state = store.getState().auth;
    
    expect(state.user).toEqual(mockAuthUser);
    expect(state.isRestoring).toBe(false);
  });

  it('should restore the locally saved profile name with the secure session', async () => {
    (secureToken.getToken as jest.Mock).mockResolvedValue('test-token');
    (authApi.getCurrentUser as jest.Mock).mockResolvedValue(mockAuthUser);
    (profileStorage.loadProfileOverride as jest.Mock).mockReturnValue({
      firstName: 'Ada',
      lastName: 'Lovelace',
    });

    const store = configureStore({
      reducer: {auth: authReducer},
    });

    await store.dispatch(restoreSession());

    expect(store.getState().auth.user).toMatchObject({
      firstName: 'Ada',
      lastName: 'Lovelace',
    });
  });

  it('should handle restoreSession with no token', async () => {
    (secureToken.getToken as jest.Mock).mockResolvedValue(null);
    
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    
    await store.dispatch(restoreSession());
    const state = store.getState().auth;
    
    expect(state.user).toBeNull();
    expect(state.isRestoring).toBe(false);
  });

  it('should handle loginUser pending', () => {
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    
    store.dispatch(loginUser({username: 'test', password: 'password'}));
    const state = store.getState().auth;
    
    expect(state.isSubmitting).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should handle loginUser fulfilled', async () => {
    (authApi.login as jest.Mock).mockResolvedValue({
      accessToken: 'test-token',
      ...mockAuthUser,
    });
    (secureToken.saveToken as jest.Mock).mockResolvedValue(undefined);
    
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    
    await store.dispatch(loginUser({username: 'test', password: 'password'}));
    const state = store.getState().auth;
    
    expect(state.isSubmitting).toBe(false);
    expect(state.user).toEqual(mockAuthUser);
    expect(secureToken.saveToken).toHaveBeenCalledWith('test-token');
  });

  it('should update the signed-in profile without adding password data to auth state', () => {
    const updatedUser = {...mockAuthUser, firstName: 'Ada', lastName: 'Lovelace'};
    const store = configureStore({
      reducer: {auth: authReducer},
      preloadedState: {
        auth: {
          user: mockAuthUser,
          isRestoring: false,
          isSubmitting: false,
          error: null,
        },
      },
    });

    store.dispatch(
      updateProfile.fulfilled(
        {user: updatedUser, serverUpdated: true, serverError: null},
        'profile-update-test',
        {firstName: 'Ada', lastName: 'Lovelace'},
      ),
    );

    const state = store.getState().auth;
    expect(state.user).toEqual(updatedUser);
    expect(state).not.toHaveProperty('currentPassword');
    expect(state).not.toHaveProperty('newPassword');
  });

  it('should save profile overrides locally when the demo API is unavailable', async () => {
    (secureToken.getToken as jest.Mock).mockResolvedValue('test-token');
    (authApi.updateProfile as jest.Mock).mockRejectedValue(new Error('Network unavailable'));
    (profileStorage.saveProfileOverride as jest.Mock).mockImplementation(() => undefined);
    const store = configureStore({
      reducer: {
        auth: authReducer,
        favourites: favouritesReducer,
        theme: themeReducer,
        [recipesApi.reducerPath]: recipesApi.reducer,
      },
      middleware: getDefaultMiddleware => getDefaultMiddleware().concat(recipesApi.middleware),
      preloadedState: {
        auth: {
          user: mockAuthUser,
          isRestoring: false,
          isSubmitting: false,
          error: null,
        },
      },
    });

    const result = await store.dispatch(
      updateProfile({firstName: 'Ada', lastName: 'Lovelace'}),
    );

    expect(updateProfile.fulfilled.match(result)).toBe(true);
    if (updateProfile.fulfilled.match(result)) {
      expect(result.payload.serverUpdated).toBe(false);
      expect(result.payload.serverError).toBe('Network unavailable');
    }
    expect(profileStorage.saveProfileOverride).toHaveBeenCalledWith(1, {
      firstName: 'Ada',
      lastName: 'Lovelace',
    });
    expect(store.getState().auth.user).toMatchObject({
      firstName: 'Ada',
      lastName: 'Lovelace',
    });
  });

  it('should handle loginUser rejected', async () => {
    (authApi.login as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));
    
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    
    await store.dispatch(loginUser({username: 'test', password: 'wrong'}));
    const state = store.getState().auth;
    
    expect(state.isSubmitting).toBe(false);
    expect(state.error).toBe('Invalid credentials');
  });

  it('should handle registerUser pending', () => {
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    
    store.dispatch(registerUser({
      firstName: 'Test',
      lastName: 'User',
      username: 'testuser',
      email: 'test@example.com',
      password: 'password',
    }));
    const state = store.getState().auth;
    
    expect(state.isSubmitting).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should handle registerUser fulfilled', async () => {
    (authApi.registerUser as jest.Mock).mockResolvedValue(undefined);
    
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    
    await store.dispatch(registerUser({
      firstName: 'Test',
      lastName: 'User',
      username: 'testuser',
      email: 'test@example.com',
      password: 'password',
    }));
    const state = store.getState().auth;
    
    expect(state.isSubmitting).toBe(false);
  });

  it('should handle registerUser rejected', async () => {
    (authApi.registerUser as jest.Mock).mockRejectedValue(new Error('Username already exists'));
    
    const store = configureStore({
      reducer: {auth: authReducer},
    });
    
    await store.dispatch(registerUser({
      firstName: 'Test',
      lastName: 'User',
      username: 'testuser',
      email: 'test@example.com',
      password: 'password',
    }));
    const state = store.getState().auth;
    
    expect(state.isSubmitting).toBe(false);
    expect(state.error).toBe('Username already exists');
  });

  it('should handle logoutUser fulfilled', async () => {
    (secureToken.clearToken as jest.Mock).mockResolvedValue(undefined);
    
    const store = configureStore({
      reducer: {auth: authReducer},
      preloadedState: {
        auth: {
          user: mockAuthUser,
          isRestoring: false,
          isSubmitting: false,
          error: null,
        },
      },
    });
    
    await store.dispatch(logoutUser());
    const state = store.getState().auth;
    
    expect(state.user).toBeNull();
    expect(secureToken.clearToken).toHaveBeenCalled();
  });
});
