import { graphql, rest } from 'msw';
import { bookDetails, booksByGenre, borrowersByBook, genres, userDetails, users } from './fixtures';

// Handlers de MSW: simulan la API REST y la API GraphQL del backend mock durante las pruebas.
export const handlers = [
  rest.get('/api/genres', (req, res, ctx) => res(ctx.json(genres))),

  rest.get('/api/books', (req, res, ctx) => {
    const genre = req.url.searchParams.get('genre');
    if (!booksByGenre[genre]) {
      return res(ctx.status(404), ctx.json({ error: 'Género no encontrado.' }));
    }
    return res(ctx.json(booksByGenre[genre]));
  }),

  rest.get('/api/users', (req, res, ctx) => res(ctx.json(users))),

  graphql.query('BorrowersByBooks', (req, res, ctx) =>
    res(
      ctx.data({
        borrowersByBooks: req.variables.bookIds.map((bookId) => ({
          bookId,
          borrowers: borrowersByBook[bookId] || [],
        })),
      })
    )
  ),

  graphql.query('BookDetail', (req, res, ctx) =>
    res(ctx.data({ bookDetail: bookDetails[req.variables.id] || null }))
  ),

  graphql.query('UserDetail', (req, res, ctx) =>
    res(ctx.data({ userDetail: userDetails[req.variables.id] || null }))
  ),
];
