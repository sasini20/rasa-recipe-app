import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import type {RootState} from '../../app/store';
import * as authApi from './authApi';
import {clearToken, getToken, saveToken} from './secureToken';

type AuthState = {
  user: authApi.AuthUser | null;
  isRestoring: boolean; // true until the startup session check finishes
  isSubmitting: boolean;
  error: string | null;
};

const initialState: AuthState = {
  user: null,
  isRestoring: true,
  isSubmitting: false,
  error: null,
};

function toMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

export const loginUser = createAsyncThunk<
  authApi.AuthUser,
  {username: string; password: string},
  {rejectValue: string}
>('auth/login', async ({username, password}, {rejectWithValue}) => {
  try {
    const response = await authApi.login(username, password);
    await saveToken(response.accessToken);
    // Keep only the profile in Redux. Tokens never enter the store.
    return {
      id: response.id,
      username: response.username,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      image: response.image,
    };
  } catch (error) {
    return rejectWithValue(toMessage(error));
  }
});

export const registerUser = createAsyncThunk<
  void,
  authApi.RegisterInput,
  {rejectValue: string}
>('auth/register', async (input, {rejectWithValue}) => {
  try {
    await authApi.registerUser(input);
    return undefined;
  } catch (error) {
    return rejectWithValue(toMessage(error));
  }
});

export const restoreSession = createAsyncThunk<authApi.AuthUser | null>(
  'auth/restore',
  async () => {
    const token = await getToken();
    if (!token) {
      return null;
    }
    try {
      return await authApi.getCurrentUser(token);
    } catch {
      // Expired or invalid token: drop it and start signed out.
      await clearToken();
      return null;
    }
  },
);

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
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isRestoring = false;
      })
      .addCase(restoreSession.rejected, state => {
        state.isRestoring = false;
      })
      .addCase(loginUser.pending, state => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload ?? 'Login failed';
      })
      .addCase(registerUser.pending, state => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, state => {
        state.isSubmitting = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload ?? 'Registration failed';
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