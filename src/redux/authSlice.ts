import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getData, saveData, removeData, KEYS } from '../utils/storage';

export interface User {
  fullName: string;
  email: string;
  gender: string;
  mobileNumber: string;
  address: string;
  city: string;
  password?: string;
  avatarId?: string;
}

export interface SessionData {
  isLoggedIn: boolean;
  email: string;
}

interface AuthState {
  isLoggedIn: boolean;
  currentUserEmail: string | null;
  sessionLoaded: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  isLoggedIn: false,
  currentUserEmail: null,
  sessionLoaded: false,
  loading: false,
  error: null,
};

// Async Thunks
export const checkSession = createAsyncThunk('auth/checkSession', async (_, { rejectWithValue }) => {
  try {
    const session = await getData<SessionData>(KEYS.SESSION);
    if (session && session.isLoggedIn) {
      // Also verify user still exists in USER_DATA
      const users = await getData<Record<string, User>>(KEYS.USER_DATA) || {};
      if (users[session.email]) {
        return session.email;
      }
    }
    return null;
  } catch (error: any) {
    return rejectWithValue(error.message || 'Failed to check session');
  }
});

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData: User, { rejectWithValue }) => {
    try {
      const users = await getData<Record<string, User>>(KEYS.USER_DATA) || {};
      const emailLower = userData.email.toLowerCase();

      if (users[emailLower]) {
        return rejectWithValue('Email is already registered');
      }

      // Add default avatar if not present
      const newUser = {
        ...userData,
        email: emailLower,
        avatarId: '1524504388992-f33b3aab1c74', // Default profile picture from mock data
      };

      users[emailLower] = newUser;
      await saveData(KEYS.USER_DATA, users);
      return newUser;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const users = await getData<Record<string, User>>(KEYS.USER_DATA) || {};
      const emailLower = email.toLowerCase();
      const user = users[emailLower];

      if (!user || user.password !== password) {
        return rejectWithValue('Invalid email or password');
      }

      const session: SessionData = {
        isLoggedIn: true,
        email: emailLower,
      };

      await saveData(KEYS.SESSION, session);
      return user;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Login failed');
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, { rejectWithValue }) => {
  try {
    await removeData(KEYS.SESSION);
    await removeData(KEYS.PROFILE);
    return null;
  } catch (error: any) {
    return rejectWithValue(error.message || 'Logout failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // checkSession
    builder.addCase(checkSession.fulfilled, (state, action: PayloadAction<string | null>) => {
      state.sessionLoaded = true;
      if (action.payload) {
        state.isLoggedIn = true;
        state.currentUserEmail = action.payload;
      } else {
        state.isLoggedIn = false;
        state.currentUserEmail = null;
      }
    });
    builder.addCase(checkSession.rejected, (state) => {
      state.sessionLoaded = true;
      state.isLoggedIn = false;
      state.currentUserEmail = null;
    });

    // registerUser
    builder.addCase(registerUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(registerUser.fulfilled, (state) => {
      state.loading = false;
    });
    builder.addCase(registerUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // loginUser
    builder.addCase(loginUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action: PayloadAction<User>) => {
      state.loading = false;
      state.isLoggedIn = true;
      state.currentUserEmail = action.payload.email;
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // logoutUser
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.isLoggedIn = false;
      state.currentUserEmail = null;
    });

    // Sync auth state if user changes email in profile update
    builder.addCase('profile/updateProfile/fulfilled', (state, action: any) => {
      if (action.payload && action.payload.email) {
        state.currentUserEmail = action.payload.email;
      }
    });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
