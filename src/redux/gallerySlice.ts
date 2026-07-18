import { createSlice, createAsyncThunk, PayloadAction, createSelector } from '@reduxjs/toolkit';
import axios from 'axios';
export interface Photo {
  id: string;
  author: string;
  likes: number;
  downloads: number;
  views: number;
  photoId: string;
  category: string;
  description: string;
  avatarId?: string; // Repurposed for Picsum high-res download URL
}

interface GalleryState {
  rawImages: Photo[]; // Cumulative images fetched from Picsum
  page: number;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  hasMore: boolean;
  searchQuery: string;
  selectedFilter: string; // 'All', 'Author A-M', 'Author N-Z'
}

const initialState: GalleryState = {
  rawImages: [],
  page: 1,
  loading: false,
  refreshing: false,
  error: null,
  hasMore: true,
  searchQuery: '',
  selectedFilter: 'All',
};

// Map Picsum format to our app's Photo interface
const mapPicsumToPhoto = (picsumItem: any): Photo => {
  const idNum = parseInt(picsumItem.id) || 0;
  // Deterministic values based on ID
  const likes = (idNum * 17) % 1800 + 120;
  const downloads = (idNum * 43) % 7500 + 350;
  const views = (idNum * 97) % 35000 + 1200;
  
  // Assign categories deterministically
  const categories = ['Landscape', 'Mountains', 'Forest', 'Desert', 'Lakes', 'Coastal', 'Night Sky'];
  const category = categories[idNum % categories.length];

  return {
    id: `picsum-${picsumItem.id}`,
    author: picsumItem.author,
    likes,
    downloads,
    views,
    // Use smaller size for grid image, but store actual download_url inside a custom field
    photoId: `https://picsum.photos/id/${picsumItem.id}/500/400`,
    category,
    description: `A stunning captured view by photographer ${picsumItem.author}. High resolution image provided by Picsum API.`,
    avatarId: picsumItem.download_url, // Let's repurpose this for downloading
  };
};

export const fetchImages = createAsyncThunk(
  'gallery/fetchImages',
  async ({ page, limit = 50 }: { page: number; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`https://picsum.photos/v2/list?page=${page}&limit=${limit}`, {
        timeout: 10000, // 10s timeout
      });
      const data = response.data;
      if (!Array.isArray(data) || data.length === 0) {
        return { images: [], page, hasMore: false };
      }
      const mapped = data.map(mapPicsumToPhoto);
      return { images: mapped, page, hasMore: true };
    } catch (error: any) {
      const errMsg = error.response?.data?.message || error.message || 'Failed to fetch images';
      return rejectWithValue(errMsg);
    }
  }
);

const gallerySlice = createSlice({
  name: 'gallery',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedFilter: (state, action: PayloadAction<string>) => {
      state.selectedFilter = action.payload;
    },
    resetGallery: (state) => {
      state.rawImages = [];
      state.page = 1;
      state.hasMore = true;
      state.error = null;
    },
    setRefreshing: (state, action: PayloadAction<boolean>) => {
      state.refreshing = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchImages.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchImages.fulfilled, (state, action) => {
      state.loading = false;
      state.refreshing = false;
      const { images, page, hasMore } = action.payload;

      if (page === 1) {
        state.rawImages = images;
      } else {
        // Prevent duplicate images
        const existingIds = new Set(state.rawImages.map((img) => img.id));
        const newImages = images.filter((img) => !existingIds.has(img.id));
        state.rawImages = [...state.rawImages, ...newImages];
      }

      state.page = page;
      state.hasMore = hasMore;
    });
    builder.addCase(fetchImages.rejected, (state, action) => {
      state.loading = false;
      state.refreshing = false;
      state.error = action.payload as string;
    });
  },
});

export const { setSearchQuery, setSelectedFilter, resetGallery, setRefreshing } = gallerySlice.actions;

// Input selectors for memoization
const selectRawImages = (state: { gallery: GalleryState }) => state.gallery.rawImages;
const selectSearchQuery = (state: { gallery: GalleryState }) => state.gallery.searchQuery;
const selectSelectedFilter = (state: { gallery: GalleryState }) => state.gallery.selectedFilter;

// Memoized Selector for combining Search, Filter & Pagination
export const selectFilteredImages = createSelector(
  [selectRawImages, selectSearchQuery, selectSelectedFilter],
  (rawImages, searchQuery, selectedFilter) => {
    return rawImages.filter((photo) => {
      // Search query matches author, id, or category
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        photo.author.toLowerCase().includes(q) ||
        photo.id.toLowerCase().includes(q) ||
        photo.category.toLowerCase().includes(q);

      // Apply filters based on Author starting character
      let matchFilter = true;
      if (selectedFilter === 'Author A-M') {
        const firstChar = photo.author.trim().charAt(0).toUpperCase();
        matchFilter = firstChar >= 'A' && firstChar <= 'M';
      } else if (selectedFilter === 'Author N-Z') {
        const firstChar = photo.author.trim().charAt(0).toUpperCase();
        matchFilter = firstChar >= 'N' && firstChar <= 'Z';
      }

      return matchSearch && matchFilter;
    });
  }
);

export default gallerySlice.reducer;
