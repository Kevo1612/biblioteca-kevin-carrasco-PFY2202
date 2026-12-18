import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchBookDetail, fetchUserDetail } from '../../services/api';

const emptyDetail = { id: null, status: 'idle', data: null, error: null };

const initialState = { book: { ...emptyDetail }, user: { ...emptyDetail } };

// Detalle de un libro (GraphQL): copias y usuarios con copias prestadas.
export const loadBookDetail = createAsyncThunk('details/loadBookDetail', (id) =>
  fetchBookDetail(id)
);

// Detalle de un usuario (GraphQL): sus préstamos con los datos de cada libro.
export const loadUserDetail = createAsyncThunk('details/loadUserDetail', (id) =>
  fetchUserDetail(id)
);

// Agrega al builder los casos pending/fulfilled/rejected de un detalle.
function addDetailCases(builder, thunk, key) {
  builder
    .addCase(thunk.pending, (state, action) => {
      state[key] = { id: action.meta.arg, status: 'loading', data: null, error: null };
    })
    .addCase(thunk.fulfilled, (state, action) => {
      // Se ignoran respuestas de un id que ya no se está mostrando.
      if (state[key].id === action.meta.arg) {
        state[key] = { id: action.meta.arg, status: 'succeeded', data: action.payload, error: null };
      }
    })
    .addCase(thunk.rejected, (state, action) => {
      if (state[key].id === action.meta.arg) {
        state[key] = { id: action.meta.arg, status: 'failed', data: null, error: action.error.message };
      }
    });
}

const detailsSlice = createSlice({
  name: 'details',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    addDetailCases(builder, loadBookDetail, 'book');
    addDetailCases(builder, loadUserDetail, 'user');
  },
});

export const selectBookDetail = (state) => state.details.book;
export const selectUserDetail = (state) => state.details.user;
export default detailsSlice.reducer;
