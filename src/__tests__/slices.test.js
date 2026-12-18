import { rest } from 'msw';
import { setupStore } from '../app/store';
import booksReducer, { loadBooks, loadGenres, selectGenre } from '../features/books/booksSlice';
import detailsReducer, { loadBookDetail, loadUserDetail } from '../features/details/detailsSlice';
import { loadUsers } from '../features/users/usersSlice';
import { server } from '../mocks/server';

describe('booksSlice', () => {
  it('loadGenres guarda los géneros y selecciona el primero', async () => {
    const store = setupStore();

    await store.dispatch(loadGenres());

    const { books } = store.getState();
    expect(books.genresStatus).toBe('succeeded');
    expect(books.genres).toEqual(['Novela', 'Ciencia ficción', 'Fantasía']);
    expect(books.selectedGenre).toBe('Novela');
  });

  it('loadGenres no cambia el género si ya había uno seleccionado', async () => {
    const store = setupStore();
    store.dispatch(selectGenre('Fantasía'));

    await store.dispatch(loadGenres());

    expect(store.getState().books.selectedGenre).toBe('Fantasía');
  });

  it('loadGenres deja el género en null si no hay géneros', async () => {
    server.use(rest.get('/api/genres', (req, res, ctx) => res(ctx.json([]))));
    const store = setupStore();

    await store.dispatch(loadGenres());

    expect(store.getState().books.selectedGenre).toBeNull();
  });

  it('loadGenres registra el error cuando la API falla', async () => {
    server.use(rest.get('/api/genres', (req, res, ctx) => res(ctx.status(500))));
    const store = setupStore();

    await store.dispatch(loadGenres());

    expect(store.getState().books.genresStatus).toBe('failed');
    expect(store.getState().books.genresError).toBe('No se pudieron cargar los géneros.');
  });

  it('loadGenres no hace una segunda petición mientras la primera sigue en curso', async () => {
    let calls = 0;
    server.use(
      rest.get('/api/genres', (req, res, ctx) => {
        calls += 1;
        return res(ctx.json(['Novela']));
      })
    );
    const store = setupStore();

    const first = store.dispatch(loadGenres());
    store.dispatch(loadGenres());
    await first;

    expect(calls).toBe(1);
  });

  it('loadBooks guarda libros (REST) y usuarios con copias prestadas (GraphQL)', async () => {
    const store = setupStore();
    store.dispatch(selectGenre('Novela'));

    await store.dispatch(loadBooks('Novela'));

    const { books } = store.getState();
    expect(books.status).toBe('succeeded');
    expect(books.items).toHaveLength(3);
    expect(books.borrowersByBook['1']).toHaveLength(3);
    expect(books.borrowersByBook['5']).toEqual([]);
  });

  it('loadBooks no consulta GraphQL cuando el género no tiene libros', async () => {
    server.use(rest.get('/api/books', (req, res, ctx) => res(ctx.json([]))));
    const store = setupStore();
    store.dispatch(selectGenre('Novela'));

    await store.dispatch(loadBooks('Novela'));

    expect(store.getState().books.items).toEqual([]);
    expect(store.getState().books.status).toBe('succeeded');
  });

  it('loadBooks registra el error cuando la API falla', async () => {
    server.use(rest.get('/api/books', (req, res, ctx) => res(ctx.status(500))));
    const store = setupStore();
    store.dispatch(selectGenre('Novela'));

    await store.dispatch(loadBooks('Novela'));

    expect(store.getState().books.status).toBe('failed');
    expect(store.getState().books.error).toBe('No se pudieron cargar los libros.');
  });

  it('ignora respuestas de un género que ya no está seleccionado', () => {
    const state = { ...booksReducer(undefined, { type: 'init' }), selectedGenre: 'Fantasía', status: 'loading' };

    const afterSuccess = booksReducer(state, {
      type: loadBooks.fulfilled.type,
      payload: { books: [{ id: '1' }], borrowers: [] },
      meta: { arg: 'Novela' },
    });
    const afterError = booksReducer(state, {
      type: loadBooks.rejected.type,
      error: { message: 'Falló' },
      meta: { arg: 'Novela' },
    });

    expect(afterSuccess).toBe(state);
    expect(afterError).toBe(state);
  });
});

describe('usersSlice', () => {
  it('loadUsers guarda los usuarios', async () => {
    const store = setupStore();

    await store.dispatch(loadUsers());

    expect(store.getState().users.status).toBe('succeeded');
    expect(store.getState().users.items).toHaveLength(3);
  });

  it('loadUsers registra el error cuando la API falla', async () => {
    server.use(rest.get('/api/users', (req, res, ctx) => res(ctx.status(500))));
    const store = setupStore();

    await store.dispatch(loadUsers());

    expect(store.getState().users.status).toBe('failed');
    expect(store.getState().users.error).toBe('No se pudieron cargar los usuarios.');
  });
});

describe('detailsSlice', () => {
  it('loadBookDetail guarda el detalle del libro', async () => {
    const store = setupStore();

    await store.dispatch(loadBookDetail('1'));

    const { book } = store.getState().details;
    expect(book.id).toBe('1');
    expect(book.status).toBe('succeeded');
    expect(book.data.title).toBe('Las calles del olvido');
  });

  it('loadUserDetail guarda el detalle del usuario', async () => {
    const store = setupStore();

    await store.dispatch(loadUserDetail('1'));

    expect(store.getState().details.user.data.loans).toHaveLength(2);
  });

  it('loadBookDetail registra el error cuando GraphQL falla', async () => {
    server.use(rest.post('/graphql', (req, res, ctx) => res(ctx.status(500))));
    const store = setupStore();

    await store.dispatch(loadBookDetail('1'));

    expect(store.getState().details.book.status).toBe('failed');
    expect(store.getState().details.book.error).toBe('No se pudo comunicar con el servicio GraphQL.');
  });

  it('ignora respuestas de un id que ya no se está mostrando', () => {
    const state = detailsReducer(undefined, {
      type: loadBookDetail.pending.type,
      meta: { arg: '2' },
    });

    const afterSuccess = detailsReducer(state, {
      type: loadBookDetail.fulfilled.type,
      payload: { id: '1' },
      meta: { arg: '1' },
    });
    const afterError = detailsReducer(state, {
      type: loadBookDetail.rejected.type,
      error: { message: 'Falló' },
      meta: { arg: '1' },
    });

    expect(afterSuccess).toBe(state);
    expect(afterError).toBe(state);
  });
});
