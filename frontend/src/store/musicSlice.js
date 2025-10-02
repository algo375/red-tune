import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Async thunks
export const searchMusic = createAsyncThunk(
  'music/search',
  async ({ query, maxResults = 20 }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API}/music/search`, {
        params: { q: query, max_results: maxResults }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Search failed');
    }
  }
);

export const getTrendingMusic = createAsyncThunk(
  'music/trending',
  async (maxResults = 20, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API}/music/trending`, {
        params: { max_results: maxResults }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get trending music');
    }
  }
);

export const getTrackDetails = createAsyncThunk(
  'music/trackDetails',
  async (videoId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API}/music/track/${videoId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get track details');
    }
  }
);

export const createPlaylist = createAsyncThunk(
  'music/createPlaylist',
  async ({ name, description, isPublic }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API}/playlists`, {
        name,
        description,
        is_public: isPublic
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create playlist');
    }
  }
);

export const getUserPlaylists = createAsyncThunk(
  'music/getUserPlaylists',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API}/playlists`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get playlists');
    }
  }
);

export const addTrackToPlaylist = createAsyncThunk(
  'music/addTrackToPlaylist',
  async ({ playlistId, videoId }, { rejectWithValue }) => {
    try {
      await axios.post(`${API}/playlists/${playlistId}/tracks`, null, {
        params: { video_id: videoId }
      });
      return { playlistId, videoId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to add track to playlist');
    }
  }
);

export const likeTrack = createAsyncThunk(
  'music/likeTrack',
  async (videoId, { rejectWithValue }) => {
    try {
      await axios.post(`${API}/library/liked/${videoId}`);
      return videoId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to like track');
    }
  }
);

export const unlikeTrack = createAsyncThunk(
  'music/unlikeTrack',
  async (videoId, { rejectWithValue }) => {
    try {
      await axios.delete(`${API}/library/liked/${videoId}`);
      return videoId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to unlike track');
    }
  }
);

export const getLikedTracks = createAsyncThunk(
  'music/getLikedTracks',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API}/library/liked`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get liked tracks');
    }
  }
);

const initialState = {
  searchResults: [],
  trendingTracks: [],
  likedTracks: [],
  playlists: [],
  searchLoading: false,
  trendingLoading: false,
  playlistsLoading: false,
  likedTracksLoading: false,
  searchQuery: '',
  error: null,
};

const musicSlice = createSlice({
  name: 'music',
  initialState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchQuery = '';
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Search music
      .addCase(searchMusic.pending, (state) => {
        state.searchLoading = true;
        state.error = null;
      })
      .addCase(searchMusic.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.searchResults = action.payload.tracks;
      })
      .addCase(searchMusic.rejected, (state, action) => {
        state.searchLoading = false;
        state.error = action.payload;
      })
      // Trending music
      .addCase(getTrendingMusic.pending, (state) => {
        state.trendingLoading = true;
        state.error = null;
      })
      .addCase(getTrendingMusic.fulfilled, (state, action) => {
        state.trendingLoading = false;
        state.trendingTracks = action.payload.tracks;
      })
      .addCase(getTrendingMusic.rejected, (state, action) => {
        state.trendingLoading = false;
        state.error = action.payload;
      })
      // Playlists
      .addCase(createPlaylist.fulfilled, (state, action) => {
        state.playlists.push(action.payload);
      })
      .addCase(getUserPlaylists.pending, (state) => {
        state.playlistsLoading = true;
      })
      .addCase(getUserPlaylists.fulfilled, (state, action) => {
        state.playlistsLoading = false;
        state.playlists = action.payload;
      })
      .addCase(getUserPlaylists.rejected, (state, action) => {
        state.playlistsLoading = false;
        state.error = action.payload;
      })
      // Liked tracks
      .addCase(likeTrack.fulfilled, (state, action) => {
        // Track liked
      })
      .addCase(getLikedTracks.pending, (state) => {
        state.likedTracksLoading = true;
      })
      .addCase(getLikedTracks.fulfilled, (state, action) => {
        state.likedTracksLoading = false;
        state.likedTracks = action.payload.tracks;
      })
      .addCase(getLikedTracks.rejected, (state, action) => {
        state.likedTracksLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setSearchQuery, clearSearchResults, clearError } = musicSlice.actions;
export default musicSlice.reducer;