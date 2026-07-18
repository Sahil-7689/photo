import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getData, saveData, KEYS } from '../utils/storage';
import { User } from './authSlice';

interface ProfileState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProfileState = {
  user: null,
  loading: false,
  error: null,
};

// Async Thunks
export const loadProfile = createAsyncThunk(
  'profile/loadProfile',
  async (email: string, { rejectWithValue }) => {
    try {
      const users = await getData<Record<string, User>>(KEYS.USER_DATA) || {};
      const emailLower = email.toLowerCase();
      const user = users[emailLower];
      if (!user) {
        return rejectWithValue('User profile not found');
      }
      await saveData(KEYS.PROFILE, user);
      return user;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to load profile');
    }
  }
);

export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (updatedUser: User, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { profile: ProfileState };
      const originalEmail = state.profile.user?.email.toLowerCase();
      const emailLower = updatedUser.email.toLowerCase();
      
      const users = await getData<Record<string, User>>(KEYS.USER_DATA) || {};

      // If email has changed, check if the new email is already in use
      if (originalEmail && originalEmail !== emailLower) {
        if (users[emailLower]) {
          return rejectWithValue('Email is already in use by another account');
        }
      }

      // If the email changed, remove the old key from users map
      if (originalEmail && originalEmail !== emailLower) {
        delete users[originalEmail];
      }

      // Update the user map
      users[emailLower] = {
        ...users[emailLower],
        ...updatedUser,
        email: emailLower,
      };

      await saveData(KEYS.USER_DATA, users);
      await saveData(KEYS.PROFILE, users[emailLower]);
      return users[emailLower];
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update profile');
    }
  }
);

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    setProfileUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    // loadProfile
    builder.addCase(loadProfile.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loadProfile.fulfilled, (state, action: PayloadAction<User>) => {
      state.loading = false;
      state.user = action.payload;
    });
    builder.addCase(loadProfile.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // updateProfile
    builder.addCase(updateProfile.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateProfile.fulfilled, (state, action: PayloadAction<User>) => {
      state.loading = false;
      state.user = action.payload;
    });
    builder.addCase(updateProfile.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Clear profile on logout
    builder.addCase('auth/logoutUser/fulfilled', (state) => {
      state.user = null;
    });
  },
});

export const { setProfileUser } = profileSlice.actions;
export default profileSlice.reducer;
