import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API = '/api';

export const fetchAllMatches = createAsyncThunk('match/fetchAll', async () => {
  const res = await axios.get(`${API}/matches`);
  return res.data;
});

export const createMatch = createAsyncThunk('match/create', async (data) => {
  const res = await axios.post(`${API}/matches`, data);
  return res.data;
});

export const fetchMatch = createAsyncThunk('match/fetch', async (id) => {
  const res = await axios.get(`${API}/matches/${id}`);
  return res.data;
});

export const recordToss = createAsyncThunk('match/toss', async ({ id, ...data }) => {
  const res = await axios.post(`${API}/matches/${id}/toss`, data);
  return res.data;
});

export const initInnings = createAsyncThunk('match/initInnings', async ({ id, ...data }) => {
  const res = await axios.post(`${API}/matches/${id}/init-innings`, data);
  return res.data;
});

export const recordBall = createAsyncThunk('match/recordBall', async ({ id, ...data }) => {
  const res = await axios.post(`${API}/matches/${id}/ball`, data);
  return res.data;
});

export const endInnings = createAsyncThunk('match/endInnings', async (id) => {
  const res = await axios.post(`${API}/matches/${id}/end-innings`);
  return res.data;
});

export const endMatch = createAsyncThunk('match/endMatch', async (id) => {
  const res = await axios.post(`${API}/matches/${id}/end-match`);
  return res.data;
});

const matchSlice = createSlice({
  name: 'match',
  initialState: {
    currentMatch: null,
    allMatches: [],
    lastBall: null,
    umpireDecision: null,
    loading: false,
    error: null,
    commentary: []
  },
  reducers: {
    clearCurrentMatch: (state) => {
      state.currentMatch = null;
      state.lastBall = null;
      state.commentary = [];
    },
    clearUmpireDecision: (state) => {
      state.umpireDecision = null;
    },
    addCommentary: (state, action) => {
      state.commentary.unshift(action.payload);
      if (state.commentary.length > 50) state.commentary.pop();
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllMatches.fulfilled, (state, action) => {
        state.allMatches = action.payload;
      })
      .addCase(createMatch.fulfilled, (state, action) => {
        state.currentMatch = action.payload;
      })
      .addCase(fetchMatch.fulfilled, (state, action) => {
        state.currentMatch = action.payload;
        // Rebuild commentary from ball history
        const innings = action.payload.currentInnings === 1
          ? action.payload.innings1 : action.payload.innings2;
        state.commentary = [...(innings?.ballHistory || [])].reverse().map(b => b.commentary);
      })
      .addCase(recordToss.fulfilled, (state, action) => {
        state.currentMatch = action.payload;
      })
      .addCase(initInnings.fulfilled, (state, action) => {
        state.currentMatch = action.payload;
      })
      .addCase(recordBall.fulfilled, (state, action) => {
        state.currentMatch = action.payload.match;
        state.lastBall = action.payload.lastBall;
        state.umpireDecision = action.payload.umpireDecision;
        if (action.payload.lastBall?.commentary) {
          state.commentary.unshift(action.payload.lastBall.commentary);
          if (state.commentary.length > 50) state.commentary.pop();
        }
      })
      .addCase(endInnings.fulfilled, (state, action) => {
        state.currentMatch = action.payload;
      })
      .addCase(endMatch.fulfilled, (state, action) => {
        state.currentMatch = action.payload;
      })
      .addMatcher(
        (action) => action.type.endsWith('/pending'),
        (state) => { state.loading = true; state.error = null; }
      )
      .addMatcher(
        (action) => action.type.endsWith('/fulfilled'),
        (state) => { state.loading = false; }
      )
      .addMatcher(
        (action) => action.type.endsWith('/rejected'),
        (state, action) => { state.loading = false; state.error = action.error.message; }
      );
  }
});

export const { clearCurrentMatch, clearUmpireDecision, addCommentary } = matchSlice.actions;
export default matchSlice.reducer;
