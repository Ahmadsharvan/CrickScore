import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API = '/api';

export const fetchTeams = createAsyncThunk('team/fetchAll', async () => {
  const res = await axios.get(`${API}/teams`);
  return res.data;
});

export const createTeam = createAsyncThunk('team/create', async (data) => {
  const res = await axios.post(`${API}/teams`, data);
  return res.data;
});

export const deleteTeam = createAsyncThunk('team/delete', async (id) => {
  await axios.delete(`${API}/teams/${id}`);
  return id;
});

export const updateTeam = createAsyncThunk('team/update', async ({ id, ...data }) => {
  const res = await axios.put(`${API}/teams/${id}`, data);
  return res.data;
});

const teamSlice = createSlice({
  name: 'team',
  initialState: {
    teams: [],
    selectedTeam1: null,
    selectedTeam2: null,
    loading: false,
    error: null
  },
  reducers: {
    setSelectedTeam1: (state, action) => { state.selectedTeam1 = action.payload; },
    setSelectedTeam2: (state, action) => { state.selectedTeam2 = action.payload; },
    clearSelection: (state) => { state.selectedTeam1 = null; state.selectedTeam2 = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeams.fulfilled, (state, action) => {
        state.teams = action.payload;
        state.loading = false;
      })
      .addCase(createTeam.fulfilled, (state, action) => {
        state.teams.unshift(action.payload);
        state.loading = false;
      })
      .addCase(deleteTeam.fulfilled, (state, action) => {
        state.teams = state.teams.filter(t => t._id !== action.payload);
      })
      .addCase(updateTeam.fulfilled, (state, action) => {
        const idx = state.teams.findIndex(t => t._id === action.payload._id);
        if (idx !== -1) state.teams[idx] = action.payload;
        state.loading = false;
      })
      .addMatcher(
        (action) => action.type.startsWith('team/') && action.type.endsWith('/pending'),
        (state) => { state.loading = true; state.error = null; }
      )
      .addMatcher(
        (action) => action.type.startsWith('team/') && action.type.endsWith('/rejected'),
        (state, action) => { state.loading = false; state.error = action.error.message; }
      );
  }
});

export const { setSelectedTeam1, setSelectedTeam2, clearSelection } = teamSlice.actions;
export default teamSlice.reducer;
