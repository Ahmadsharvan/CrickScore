import { configureStore } from '@reduxjs/toolkit';
import matchReducer from './slices/matchSlice';
import teamReducer from './slices/teamSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    match: matchReducer,
    team: teamReducer,
    ui: uiReducer
  }
});
