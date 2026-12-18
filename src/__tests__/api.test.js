import { graphql, rest } from 'msw';
import { server } from '../mocks/server';
import {
  fetchBookDetail,
  fetchBooksByGenre,
  fetchBorrowers,
  fetchGenres,
  fetchUserDetail,
  fetchUsers,
} from '../services/api';

describe('servicios REST', () => {
  it('fetchGenres devuelve los géneros', async () => {
    await expect(fetchGenres()).resolves.toEqual(['Novela', 'Ciencia ficción', 'Fantasía']);
  });

  it('fetchBooksByGenre devuelve los libros del género con sus copias', async () => {
    const books = await fetchBooksByGenre('Novela');

    expect(books).toHaveLength(3);
    expect(books[0]).toMatchObject({
      title: 'Las calles del olvido',
      isbn: '978-956-100037-7',
      borrowedCopies: 3,
      availableCopies: 0,
    });
  });

  it('fetchBooksByGenre codifica géneros con espacios o tildes', async () => {
    const books = await fetchBooksByGenre('Ciencia ficción');

    expect(books).toHaveLength(1);
    expect(books[0].title).toBe('Colonia Andrómeda');
  });

  it('fetchBooksByGenre lanza un error si el género no existe (404)', async () => {
    await expect(fetchBooksByGenre('Inexistente')).rejects.toThrow('No se pudieron cargar los libros.');
  });

  it('fetchUsers devuelve los usuarios', async () => {
    const users = await fetchUsers();

    expect(users).toHaveLength(3);
    expect(users[0].name).toBe('Camila Soto');
  });

  it.each([
    ['fetchGenres', () => fetchGenres(), '/api/genres', 'No se pudieron cargar los géneros.'],
    ['fetchBooksByGenre', () => fetchBooksByGenre('Novela'), '/api/books', 'No se pudieron cargar los libros.'],
    ['fetchUsers', () => fetchUsers(), '/api/users', 'No se pudieron cargar los usuarios.'],
  ])('%s lanza un error si la API responde 500', async (name, call, path, message) => {
    server.use(rest.get(path, (req, res, ctx) => res(ctx.status(500))));

    await expect(call()).rejects.toThrow(message);
  });
});

describe('servicios GraphQL', () => {
  it('fetchBorrowers devuelve los usuarios con copias prestadas por libro', async () => {
    const result = await fetchBorrowers(['1', '5']);

    expect(result).toHaveLength(2);
    expect(result[0].bookId).toBe('1');
    expect(result[0].borrowers.map((loan) => loan.user.name)).toEqual([
      'Camila Soto',
      'Matías Rojas',
      'Diego Contreras',
    ]);
    expect(result[1].borrowers).toEqual([]);
  });

  it('fetchBookDetail devuelve el detalle del libro', async () => {
    const book = await fetchBookDetail('4');

    expect(book).toMatchObject({ title: 'La casa junto al río', totalCopies: 4, availableCopies: 3 });
    expect(book.borrowers).toHaveLength(1);
  });

  it('fetchBookDetail devuelve null si el libro no existe', async () => {
    await expect(fetchBookDetail('999')).resolves.toBeNull();
  });

  it('fetchUserDetail devuelve los préstamos del usuario', async () => {
    const user = await fetchUserDetail('1');

    expect(user.name).toBe('Camila Soto');
    expect(user.loans).toHaveLength(2);
    expect(user.loans[0].book.title).toBe('Las calles del olvido');
  });

  it('fetchUserDetail devuelve null si el usuario no existe', async () => {
    await expect(fetchUserDetail('999')).resolves.toBeNull();
  });

  it('lanza el mensaje de GraphQL cuando la respuesta trae errores', async () => {
    server.use(
      graphql.query('BookDetail', (req, res, ctx) =>
        res(ctx.errors([{ message: 'Error interno de GraphQL' }]))
      )
    );

    await expect(fetchBookDetail('1')).rejects.toThrow('Error interno de GraphQL');
  });

  it('lanza un error genérico cuando GraphQL responde con status 500', async () => {
    server.use(graphql.operation((req, res, ctx) => res(ctx.status(500))));

    await expect(fetchUserDetail('1')).rejects.toThrow('No se pudo comunicar con el servicio GraphQL.');
  });
});
