import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentTrack: null,
  isPlaying: false,
  duration: 0,
  currentTime: 0,
  volume: 0.8,
  isMuted: false,
  queue: [],
  currentIndex: 0,
  repeatMode: 'off', // off, track, queue
  shuffleMode: false,
  originalQueue: [], // for shuffle
};

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    setCurrentTrack: (state, action) => {
      state.currentTrack = action.payload;
    },
    setIsPlaying: (state, action) => {
      state.isPlaying = action.payload;
    },
    setDuration: (state, action) => {
      state.duration = action.payload;
    },
    setCurrentTime: (state, action) => {
      state.currentTime = action.payload;
    },
    setVolume: (state, action) => {
      state.volume = action.payload;
      state.isMuted = false;
    },
    toggleMute: (state) => {
      state.isMuted = !state.isMuted;
    },
    setQueue: (state, action) => {
      state.queue = action.payload;
      state.originalQueue = [...action.payload];
    },
    addToQueue: (state, action) => {
      state.queue.push(action.payload);
      if (!state.shuffleMode) {
        state.originalQueue.push(action.payload);
      }
    },
    removeFromQueue: (state, action) => {
      const index = action.payload;
      state.queue.splice(index, 1);
      if (!state.shuffleMode) {
        state.originalQueue.splice(index, 1);
      }
      if (state.currentIndex > index) {
        state.currentIndex--;
      }
    },
    setCurrentIndex: (state, action) => {
      state.currentIndex = action.payload;
    },
    nextTrack: (state) => {
      if (state.repeatMode === 'track') {
        return; // Stay on current track
      }
      
      if (state.currentIndex < state.queue.length - 1) {
        state.currentIndex++;
      } else if (state.repeatMode === 'queue') {
        state.currentIndex = 0;
      }
      
      if (state.queue[state.currentIndex]) {
        state.currentTrack = state.queue[state.currentIndex];
      }
    },
    previousTrack: (state) => {
      if (state.currentIndex > 0) {
        state.currentIndex--;
      } else if (state.repeatMode === 'queue') {
        state.currentIndex = state.queue.length - 1;
      }
      
      if (state.queue[state.currentIndex]) {
        state.currentTrack = state.queue[state.currentIndex];
      }
    },
    toggleRepeat: (state) => {
      const modes = ['off', 'queue', 'track'];
      const currentModeIndex = modes.indexOf(state.repeatMode);
      state.repeatMode = modes[(currentModeIndex + 1) % modes.length];
    },
    toggleShuffle: (state) => {
      state.shuffleMode = !state.shuffleMode;
      
      if (state.shuffleMode) {
        // Shuffle the queue
        const currentTrack = state.queue[state.currentIndex];
        const shuffled = [...state.queue];
        
        // Fisher-Yates shuffle
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        
        state.queue = shuffled;
        state.currentIndex = shuffled.findIndex(track => track.id === currentTrack?.id) || 0;
      } else {
        // Restore original order
        const currentTrack = state.queue[state.currentIndex];
        state.queue = [...state.originalQueue];
        state.currentIndex = state.originalQueue.findIndex(track => track.id === currentTrack?.id) || 0;
      }
    },
    playTrack: (state, action) => {
      const { track, queue, index } = action.payload;
      state.currentTrack = track;
      state.isPlaying = true;
      
      if (queue) {
        state.queue = queue;
        state.originalQueue = [...queue];
        state.currentIndex = index || 0;
      }
    },
    clearQueue: (state) => {
      state.queue = [];
      state.originalQueue = [];
      state.currentIndex = 0;
      state.currentTrack = null;
      state.isPlaying = false;
    },
  },
});

export const {
  setCurrentTrack,
  setIsPlaying,
  setDuration,
  setCurrentTime,
  setVolume,
  toggleMute,
  setQueue,
  addToQueue,
  removeFromQueue,
  setCurrentIndex,
  nextTrack,
  previousTrack,
  toggleRepeat,
  toggleShuffle,
  playTrack,
  clearQueue,
} = playerSlice.actions;

export default playerSlice.reducer;