import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchUsers } from '../../services/api';

const initialState = { items: [], status: 'idle', error: null };

// Carga la lista de usuarios desde la API REST.
export const loadUsers = createAsyncThunk('users/loadUsers', () => fetchUsers());

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadUsers.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(loadUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export const selectUsersState = (state) => state.users;
export default usersSlice.reducer;
