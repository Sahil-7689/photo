import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getData, saveData, KEYS } from '../utils/storage';
import { Photo } from './gallerySlice';

interface FavoriteState {
  favorites: Photo[];
  favoriteIds: string[];
}

const initialState: FavoriteState = {
  favorites: [],
  favoriteIds: [],
};

// Async Thunks
export const loadFavorites = createAsyncThunk('favorites/loadFavorites', async (_, { rejectWithValue }) => {
  try {
    const favorites = await getData<Photo[]>(KEYS.FAVORITES);
    return favorites || [];
  } catch (error: any) {
    return rejectWithValue(error.message || 'Failed to load favorites');
  }
});

export const toggleFavorite = createAsyncThunk(
  'favorites/toggleFavorite',
  async (photoId: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { favorites: FavoriteState; gallery: any };
      const currentFavorites = state.favorites.favorites || [];
      const exists = currentFavorites.some((p) => p.id === photoId);
      
      let nextFavorites: Photo[];
      if (exists) {
        nextFavorites = currentFavorites.filter((p) => p.id !== photoId);
      } else {
        const photo = state.gallery.rawImages.find((p: Photo) => p.id === photoId);
        if (!photo) {
          return rejectWithValue('Photo not found in gallery');
        }
        nextFavorites = [...currentFavorites, photo];
      }

      await saveData(KEYS.FAVORITES, nextFavorites);
      return nextFavorites;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to toggle favorite');
    }
  }
);

const favoriteSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(loadFavorites.fulfilled, (state, action: PayloadAction<Photo[]>) => {
      state.favorites = action.payload;
      state.favoriteIds = action.payload.map((p) => p.id);
    });
    builder.addCase(toggleFavorite.fulfilled, (state, action: PayloadAction<Photo[]>) => {
      state.favorites = action.payload;
      state.favoriteIds = action.payload.map((p) => p.id);
    });
  },
});

export default favoriteSlice.reducer;
