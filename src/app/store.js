import { combineReducers, configureStore } from '@reduxjs/toolkit';
import booksReducer from '../features/books/booksSlice';
import detailsReducer from '../features/details/detailsSlice';
import usersReducer from '../features/users/usersSlice';

const rootReducer = combineReducers({
  books: booksReducer,
  users: usersReducer,
  details: detailsReducer,
});

// Crea un store nuevo (se usa también en las pruebas para partir siempre de un estado limpio).
export function setupStore(preloadedState) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export const store = setupStore();
