import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchBooksByGenre, fetchBorrowers, fetchGenres } from '../../services/api';

const initialState = {
  genres: [],
  genresStatus: 'idle',
  genresError: null,
  selectedGenre: null,
  items: [],
  borrowersByBook: {},
  status: 'idle',
  error: null,
};

// Carga la lista de géneros desde la API REST.
export const loadGenres = createAsyncThunk('books/loadGenres', () => fetchGenres(), {
  condition: (arg, { getState }) => getState().books.genresStatus !== 'loading',
});

// Carga los libros del género (REST) y los usuarios con copias prestadas (GraphQL).
export const loadBooks = createAsyncThunk('books/loadBooks', async (genre) => {
  const books = await fetchBooksByGenre(genre);
  const borrowers = books.length > 0 ? await fetchBorrowers(books.map((book) => book.id)) : [];
  return { books, borrowers };
});

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    selectGenre(state, action) {
      state.selectedGenre = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadGenres.pending, (state) => {
        state.genresStatus = 'loading';
        state.genresError = null;
      })
      .addCase(loadGenres.fulfilled, (state, action) => {
        state.genresStatus = 'succeeded';
        state.genres = action.payload;
        if (!state.selectedGenre) {
          state.selectedGenre = action.payload[0] || null;
        }
      })
      .addCase(loadGenres.rejected, (state, action) => {
        state.genresStatus = 'failed';
        state.genresError = action.error.message;
      })
      .addCase(loadBooks.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.items = [];
        state.borrowersByBook = {};
      })
      .addCase(loadBooks.fulfilled, (state, action) => {
        // Se ignoran respuestas de un género que ya no está seleccionado.
        if (action.meta.arg !== state.selectedGenre) {
          return;
        }
        state.status = 'succeeded';
        state.items = action.payload.books;
        state.borrowersByBook = Object.fromEntries(
          action.payload.borrowers.map((entry) => [entry.bookId, entry.borrowers])
        );
      })
      .addCase(loadBooks.rejected, (state, action) => {
        if (action.meta.arg !== state.selectedGenre) {
          return;
        }
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { selectGenre } = booksSlice.actions;
export const selectBooksState = (state) => state.books;
export default booksSlice.reducer;
