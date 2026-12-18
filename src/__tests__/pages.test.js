import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { graphql, rest } from 'msw';
import App from '../App';
import { server } from '../mocks/server';
import { renderWithProviders } from '../test-utils';

const renderRoute = (route) => renderWithProviders(<App />, { route });

describe('Página de libros (REST + GraphQL)', () => {
  it('muestra el estado de carga y luego los libros del primer género', async () => {
    renderRoute('/');

    expect(screen.getByRole('status')).toHaveTextContent('Cargando géneros...');
    const cards = await screen.findAllByTestId('book-card');

    expect(cards).toHaveLength(3);
    expect(screen.getByTestId('books-count')).toHaveTextContent('3 libros en Novela');
    expect(screen.getByRole('button', { name: 'Novela' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('muestra por cada libro sus copias y los usuarios con copias prestadas', async () => {
    renderRoute('/');
    const [first] = await screen.findAllByTestId('book-card');

    expect(within(first).getByText('Las calles del olvido')).toBeInTheDocument();
    expect(within(first).getByTestId('borrowed-copies')).toHaveTextContent('3');
    expect(within(first).getByTestId('available-copies')).toHaveTextContent('0');
    expect(within(first).getAllByTestId('borrower-item')).toHaveLength(3);
    expect(within(first).getByText('Diego Contreras')).toBeInTheDocument();
  });

  it('filtra por género y actualiza el listado', async () => {
    renderRoute('/');
    await screen.findAllByTestId('book-card');

    await userEvent.click(screen.getByTestId('genre-Ciencia ficción'));

    expect(await screen.findByText('Colonia Andrómeda')).toBeInTheDocument();
    expect(screen.getAllByTestId('book-card')).toHaveLength(1);
    expect(screen.getByTestId('books-count')).toHaveTextContent('1 libro en Ciencia ficción');
    expect(screen.queryByText('Las calles del olvido')).not.toBeInTheDocument();
  });

  it('muestra un mensaje cuando el género no tiene libros', async () => {
    server.use(rest.get('/api/books', (req, res, ctx) => res(ctx.json([]))));
    renderRoute('/');

    expect(await screen.findByTestId('empty-state')).toHaveTextContent('No hay libros en este género.');
  });

  it('muestra un error con reintento cuando falla la carga de libros', async () => {
    server.use(rest.get('/api/books', (req, res, ctx) => res.once(ctx.status(500))));
    renderRoute('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los libros.');

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findAllByTestId('book-card')).toHaveLength(3);
  });

  it('muestra un error con reintento cuando falla la carga de géneros', async () => {
    server.use(rest.get('/api/genres', (req, res, ctx) => res.once(ctx.status(500))));
    renderRoute('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los géneros.');

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findAllByTestId('book-card')).toHaveLength(3);
  });
});

describe('Detalle de libro (GraphQL)', () => {
  it('muestra los datos, las copias y los usuarios con copias prestadas', async () => {
    renderRoute('/libros/1');

    expect(screen.getByRole('status')).toHaveTextContent('Cargando detalle del libro...');
    expect(await screen.findByTestId('detail-title')).toHaveTextContent('Las calles del olvido');
    expect(screen.getByTestId('detail-isbn')).toHaveTextContent('978-956-100037-7');
    expect(screen.getByTestId('total-copies')).toHaveTextContent('3');
    expect(screen.getByTestId('borrowed-copies')).toHaveTextContent('3');
    expect(screen.getByTestId('available-copies')).toHaveTextContent('0');

    const rows = screen.getAllByTestId('borrower-row');
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByText('Camila Soto')).toBeInTheDocument();
    expect(within(rows[0]).getByText('01-12-2026')).toBeInTheDocument();
    expect(within(rows[0]).getByText('15-12-2026')).toBeInTheDocument();
  });

  it('indica que todas las copias están disponibles cuando nadie lo tiene prestado', async () => {
    renderRoute('/libros/5');

    expect(await screen.findByTestId('no-borrowers')).toHaveTextContent(
      'Todas las copias están disponibles.'
    );
  });

  it('muestra "no encontrado" cuando el libro no existe', async () => {
    renderRoute('/libros/999');

    expect(await screen.findByTestId('not-found')).toHaveTextContent('No encontramos este libro');
  });

  it('muestra un error con reintento cuando GraphQL falla', async () => {
    server.use(
      graphql.query('BookDetail', (req, res, ctx) =>
        res.once(ctx.errors([{ message: 'Servicio no disponible' }]))
      )
    );
    renderRoute('/libros/1');

    expect(await screen.findByRole('alert')).toHaveTextContent('Servicio no disponible');

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByTestId('detail-title')).toHaveTextContent('Las calles del olvido');
  });

  it('permite navegar a la ficha de un usuario y volver al catálogo', async () => {
    renderRoute('/libros/1');
    await screen.findByTestId('detail-title');

    await userEvent.click(within(screen.getAllByTestId('borrower-row')[0]).getByRole('link'));
    expect(await screen.findByText('Libros prestados')).toBeInTheDocument();

    await userEvent.click(screen.getByTestId('nav-libros'));
    expect(await screen.findAllByTestId('book-card')).toHaveLength(3);
  });

  it('vuelve al catálogo con el enlace "Volver"', async () => {
    renderRoute('/libros/1');
    await screen.findByTestId('detail-title');

    await userEvent.click(screen.getByRole('link', { name: /Volver al catálogo/ }));

    expect(await screen.findByRole('heading', { name: 'Catálogo de libros' })).toBeInTheDocument();
  });
});

describe('Página de usuarios (REST)', () => {
  it('lista los usuarios con sus préstamos vigentes', async () => {
    renderRoute('/usuarios');

    expect(screen.getByRole('status')).toHaveTextContent('Cargando usuarios...');
    const cards = await screen.findAllByTestId('user-card');

    expect(cards).toHaveLength(3);
    expect(within(cards[1]).getByText('Matías Rojas')).toBeInTheDocument();
    expect(within(cards[1]).getByTestId('user-active-loans')).toHaveTextContent('3');
  });

  it('muestra un mensaje cuando no hay usuarios', async () => {
    server.use(rest.get('/api/users', (req, res, ctx) => res(ctx.json([]))));
    renderRoute('/usuarios');

    expect(await screen.findByTestId('empty-state')).toHaveTextContent('No hay usuarios registrados.');
  });

  it('muestra un error con reintento cuando falla la carga', async () => {
    server.use(rest.get('/api/users', (req, res, ctx) => res.once(ctx.status(500))));
    renderRoute('/usuarios');

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los usuarios.');

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findAllByTestId('user-card')).toHaveLength(3);
  });

  it('navega al detalle de un usuario', async () => {
    renderRoute('/usuarios');

    await userEvent.click(await screen.findByRole('link', { name: 'Ver préstamos de Camila Soto' }));

    expect(await screen.findByTestId('detail-title')).toHaveTextContent('Camila Soto');
  });
});

describe('Detalle de usuario (GraphQL)', () => {
  it('muestra los libros prestados con título, autor, ISBN, fechas y estado', async () => {
    renderRoute('/usuarios/1');

    expect(screen.getByRole('status')).toHaveTextContent('Cargando préstamos del usuario...');
    expect(await screen.findByTestId('detail-title')).toHaveTextContent('Camila Soto');
    expect(screen.getByTestId('user-active-loans')).toHaveTextContent('1');

    const rows = screen.getAllByTestId('loan-row');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText('Las calles del olvido')).toBeInTheDocument();
    expect(within(rows[0]).getByText('Marta Ibarra')).toBeInTheDocument();
    expect(within(rows[0]).getByText('978-956-100037-7')).toBeInTheDocument();
    expect(within(rows[0]).getByText('01-12-2026')).toBeInTheDocument();
    expect(within(rows[0]).getByText('Pendiente (vence 15-12-2026)')).toBeInTheDocument();
    expect(within(rows[0]).getByTestId('loan-status')).toHaveTextContent('Prestado');
    expect(within(rows[1]).getByText('17-10-2026')).toBeInTheDocument();
    expect(within(rows[1]).getByTestId('loan-status')).toHaveTextContent('Devuelto');
  });

  it('muestra un mensaje cuando el usuario no tiene préstamos', async () => {
    renderRoute('/usuarios/10');

    expect(await screen.findByTestId('empty-state')).toHaveTextContent(
      'Este usuario aún no ha pedido libros.'
    );
  });

  it('muestra "no encontrado" cuando el usuario no existe', async () => {
    renderRoute('/usuarios/999');

    expect(await screen.findByTestId('not-found')).toHaveTextContent('No encontramos a este usuario.');
  });

  it('muestra un error con reintento cuando GraphQL falla', async () => {
    server.use(
      graphql.query('UserDetail', (req, res, ctx) =>
        res.once(ctx.errors([{ message: 'Servicio no disponible' }]))
      )
    );
    renderRoute('/usuarios/1');

    expect(await screen.findByRole('alert')).toHaveTextContent('Servicio no disponible');

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByTestId('detail-title')).toHaveTextContent('Camila Soto');
  });

  it('enlaza cada préstamo con el detalle del libro y permite volver a usuarios', async () => {
    renderRoute('/usuarios/1');
    await screen.findByTestId('detail-title');

    await userEvent.click(screen.getByRole('link', { name: 'Las calles del olvido' }));
    expect(await screen.findByTestId('detail-isbn')).toHaveTextContent('978-956-100037-7');

    await userEvent.click(screen.getByTestId('nav-usuarios'));
    expect(await screen.findAllByTestId('user-card')).toHaveLength(3);
  });

  it('vuelve a la lista de usuarios con el enlace "Volver"', async () => {
    renderRoute('/usuarios/1');
    await screen.findByTestId('detail-title');

    await userEvent.click(screen.getByRole('link', { name: /Volver a usuarios/ }));

    expect(await screen.findByRole('heading', { name: 'Usuarios' })).toBeInTheDocument();
  });
});

describe('Página no encontrada', () => {
  it('muestra el mensaje por defecto y un enlace al catálogo', () => {
    renderRoute('/ruta-inexistente');

    expect(screen.getByTestId('not-found')).toHaveTextContent('La página que buscas no existe.');
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/');
  });
});
