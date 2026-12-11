import {createAsyncThunk, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {UnknownAction} from 'redux';
import type {ThunkAction} from 'redux-thunk';
import type {RootState} from '../../app/store';
import * as authApi from './authApi';
import {clearToken, getToken, saveToken} from './secureToken';
import {loadProfileOverride, saveProfileOverride} from './profileStorage';
import type {
  EditProfileFormData,
  LoginFormData,
  RegisterFormData,
} from './schema';

type AuthState = {
  user: authApi.AuthUser | null;
  isRestoring: boolean; // true until the startup session check finishes
  restoreError: string | null;
  isSubmitting: boolean;
  error: string | null;
};

const initialState: AuthState = {
  user: null,
  isRestoring: true,
  restoreError: null,
  isSubmitting: false,
  error: null,
};

type AuthThunk<ReturnType> = ThunkAction<ReturnType, RootState, unknown, UnknownAction>;

function toMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

function applyProfileOverride(user: authApi.AuthUser): authApi.AuthUser {
  const override = loadProfileOverride(user.id);
  return override ? {...user, ...override} : user;
}

export const loginUser = (credentials: LoginFormData): AuthThunk<Promise<void>> =>
  async dispatch => {
    dispatch(authSlice.actions.loginStarted());
    try {
      const response = await authApi.login(credentials.username, credentials.password);
      await saveToken(response.accessToken);
      dispatch(
        authSlice.actions.loginSucceeded(
          applyProfileOverride({
            id: response.id,
            username: response.username,
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            image: response.image,
          }),
        ),
      );
    } catch (error) {
      dispatch(authSlice.actions.loginFailed(toMessage(error)));
    }
  };

export const registerUser = (input: RegisterFormData): AuthThunk<Promise<void>> =>
  async dispatch => {
    dispatch(authSlice.actions.registerStarted());
    try {
      await authApi.registerUser(input);
      dispatch(authSlice.actions.registerSucceeded());
    } catch (error) {
      dispatch(authSlice.actions.registerFailed(toMessage(error)));
      throw error;
    }
  };

export const restoreSession = createAsyncThunk<
  authApi.AuthUser | null,
  void,
  {rejectValue: string}
>(
  'auth/restore',
  async (_, {rejectWithValue}) => {
    const token = await getToken();
    if (!token) {
      return null;
    }
    try {
      return applyProfileOverride(await authApi.getCurrentUser(token));
    } catch (error) {
      if (authApi.isUnauthorizedError(error)) {
        await clearToken();
        return null;
      }
      return rejectWithValue(toMessage(error));
    }
  },
);

type ProfileUpdateResult = {
  user: authApi.AuthUser;
  serverUpdated: boolean;
  serverError: string | null;
};

export const updateProfile = createAsyncThunk<
  ProfileUpdateResult,
  EditProfileFormData,
  {state: RootState; rejectValue: string}
>('auth/updateProfile', async (profile, {getState, rejectWithValue}) => {
  const user = getState().auth.user;
  if (!user) {
    return rejectWithValue('Sign in before updating your profile.');
  }

  let serverError: string | null = null;
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('Your secure session is missing.');
    }
    await authApi.updateProfile(user.id, profile, token);
  } catch (error) {
    serverError = toMessage(error);
  }

  try {
    saveProfileOverride(user.id, profile);
  } catch (error) {
    return rejectWithValue(`Could not save your profile on this device: ${toMessage(error)}`);
  }

  return {
    user: {...user, ...profile},
    serverUpdated: serverError === null,
    serverError,
  };
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await clearToken();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    loginStarted(state) {
      state.isSubmitting = true;
      state.error = null;
    },
    loginSucceeded(state, action: PayloadAction<authApi.AuthUser>) {
      state.isSubmitting = false;
      state.user = action.payload;
    },
    loginFailed(state, action: PayloadAction<string>) {
      state.isSubmitting = false;
      state.error = action.payload;
    },
    registerStarted(state) {
      state.isSubmitting = true;
      state.error = null;
    },
    registerSucceeded(state) {
      state.isSubmitting = false;
    },
    registerFailed(state, action: PayloadAction<string>) {
      state.isSubmitting = false;
      state.error = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.pending, state => {
        state.isRestoring = true;
        state.restoreError = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isRestoring = false;
        state.restoreError = null;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.isRestoring = false;
        state.restoreError = action.payload ?? action.error.message ?? 'Could not restore session.';
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(logoutUser.fulfilled, state => {
        state.user = null;
      });
  },
});

export const {clearError} = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (state: RootState) => state.auth.user;
export const selectIsSignedIn = (state: RootState) => state.auth.user !== null;