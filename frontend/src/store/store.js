import { configureStore } from '@reduxjs/toolkit';
import authSlice from './authSlice';
import playerSlice from './playerSlice';
import musicSlice from './musicSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    player: playerSlice,
    music: musicSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;