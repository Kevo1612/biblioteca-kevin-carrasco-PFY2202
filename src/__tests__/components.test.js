import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookCard from '../components/BookCard';
import BorrowerList from '../components/BorrowerList';
import GenreFilter from '../components/GenreFilter';
import Navbar from '../components/Navbar';
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessage';
import { booksByGenre, borrowersByBook } from '../mocks/fixtures';
import { renderWithProviders } from '../test-utils';

describe('Navbar', () => {
  it('muestra los enlaces de navegación y marca el activo', () => {
    renderWithProviders(<Navbar />, { route: '/usuarios' });

    expect(screen.getByRole('link', { name: 'Libros' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Usuarios' })).toHaveAttribute('aria-current', 'page');
  });

  it('abre y cierra el menú desplegable en pantallas pequeñas', async () => {
    renderWithProviders(<Navbar />);
    const toggle = screen.getByTestId('menu-toggle');
    const nav = screen.getByTestId('main-nav');

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(nav).toHaveClass('hidden');

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAccessibleName('Cerrar menú');
    expect(nav).toHaveClass('block');

    await userEvent.click(toggle);
    expect(toggle).toHaveAccessibleName('Abrir menú');
  });

  it('cierra el menú al elegir una opción', async () => {
    renderWithProviders(<Navbar />);

    await userEvent.click(screen.getByTestId('menu-toggle'));
    await userEvent.click(screen.getByTestId('nav-usuarios'));

    expect(screen.getByTestId('menu-toggle')).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('GenreFilter', () => {
  it('muestra los géneros y marca el seleccionado', () => {
    renderWithProviders(
      <GenreFilter genres={['Novela', 'Fantasía']} selected="Fantasía" onSelect={() => {}} />
    );

    expect(screen.getByRole('button', { name: 'Novela' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Fantasía' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('informa el género elegido por el usuario', async () => {
    const onSelect = jest.fn();
    renderWithProviders(
      <GenreFilter genres={['Novela', 'Fantasía']} selected="Novela" onSelect={onSelect} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Fantasía' }));

    expect(onSelect).toHaveBeenCalledWith('Fantasía');
  });
});

describe('BorrowerList', () => {
  it('lista cada usuario con su fecha de devolución y un enlace a su ficha', () => {
    renderWithProviders(<BorrowerList borrowers={borrowersByBook['1']} />);

    expect(screen.getAllByTestId('borrower-item')).toHaveLength(3);
    expect(screen.getByRole('link', { name: 'Camila Soto' })).toHaveAttribute('href', '/usuarios/1');
    expect(screen.getByText('devuelve el 15-12-2026')).toBeInTheDocument();
  });

  it('indica que no hay copias prestadas cuando la lista está vacía o no se entrega', () => {
    const { unmount } = renderWithProviders(<BorrowerList borrowers={[]} />);
    expect(screen.getByTestId('no-borrowers')).toHaveTextContent('Sin copias prestadas.');
    unmount();

    renderWithProviders(<BorrowerList />);
    expect(screen.getByTestId('no-borrowers')).toBeInTheDocument();
  });
});

describe('BookCard', () => {
  it('muestra título, autor, ISBN, copias y usuarios con copias prestadas', () => {
    renderWithProviders(<BookCard book={booksByGenre.Novela[1]} borrowers={borrowersByBook['4']} />);

    expect(screen.getByRole('heading', { name: 'La casa junto al río' })).toBeInTheDocument();
    expect(screen.getByText('Andrés Montoya')).toBeInTheDocument();
    expect(screen.getByTestId('book-isbn')).toHaveTextContent('978-956-100148-0');
    expect(screen.getByTestId('borrowed-copies')).toHaveTextContent('1');
    expect(screen.getByTestId('available-copies')).toHaveTextContent('3');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25');
    expect(screen.getByText('Matías Rojas')).toBeInTheDocument();
    expect(screen.queryByTestId('sold-out')).not.toBeInTheDocument();
  });

  it('avisa cuando no quedan copias disponibles', () => {
    renderWithProviders(<BookCard book={booksByGenre.Novela[0]} borrowers={borrowersByBook['1']} />);

    expect(screen.getByTestId('available-copies')).toHaveTextContent('0');
    expect(screen.getByTestId('sold-out')).toHaveTextContent('Sin copias disponibles');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });

  it('enlaza al detalle del libro', () => {
    renderWithProviders(<BookCard book={booksByGenre.Novela[2]} borrowers={[]} />);

    expect(screen.getByRole('link', { name: 'Ver detalle de Memorias de un faro' })).toHaveAttribute(
      'href',
      '/libros/5'
    );
    expect(screen.getByTestId('no-borrowers')).toBeInTheDocument();
  });
});

describe('StatusMessage', () => {
  it('Loading muestra el texto indicado', () => {
    renderWithProviders(<Loading label="Cargando libros..." />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando libros...');
  });

  it('Loading usa un texto por defecto', () => {
    renderWithProviders(<Loading />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando...');
  });

  it('ErrorMessage muestra el mensaje y permite reintentar', async () => {
    const onRetry = jest.fn();
    renderWithProviders(<ErrorMessage message="Algo salió mal" onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Algo salió mal');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('ErrorMessage no muestra el botón si no hay función de reintento', () => {
    renderWithProviders(<ErrorMessage message="Sin reintento" />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('EmptyState muestra su contenido', () => {
    renderWithProviders(<EmptyState>Nada por aquí</EmptyState>);

    expect(screen.getByTestId('empty-state')).toHaveTextContent('Nada por aquí');
  });
});
