import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import BookCard from '../components/BookCard';
import GenreFilter from '../components/GenreFilter';
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessage';
import { loadBooks, loadGenres, selectBooksState, selectGenre } from '../features/books/booksSlice';

// Página principal: libros por género (máximo 10) con sus copias y los usuarios que los tienen prestados.
export default function LibrosPage() {
  const dispatch = useDispatch();
  const { genres, genresStatus, genresError, selectedGenre, items, borrowersByBook, status, error } =
    useSelector(selectBooksState);

  useEffect(() => {
    if (genresStatus === 'idle') {
      dispatch(loadGenres());
    }
  }, [dispatch, genresStatus]);

  useEffect(() => {
    if (selectedGenre) {
      dispatch(loadBooks(selectedGenre));
    }
  }, [dispatch, selectedGenre]);

  if (genresStatus === 'failed') {
    return <ErrorMessage message={genresError} onRetry={() => dispatch(loadGenres())} />;
  }

  if (genresStatus !== 'succeeded') {
    return <Loading label="Cargando géneros..." />;
  }

  return (
    <section>
      <h1 className="font-serif text-3xl font-bold text-slate-900">Catálogo de libros</h1>
      <p className="mt-1 mb-5 text-stone-600">
        Filtra por género literario para ver la disponibilidad de copias y quién las tiene prestadas.
      </p>

      <GenreFilter
        genres={genres}
        selected={selectedGenre}
        onSelect={(genre) => dispatch(selectGenre(genre))}
      />

      <div className="mt-6">
        {status === 'failed' && (
          <ErrorMessage message={error} onRetry={() => dispatch(loadBooks(selectedGenre))} />
        )}

        {status === 'loading' && <Loading label="Cargando libros..." />}

        {status === 'succeeded' && items.length === 0 && (
          <EmptyState>No hay libros en este género.</EmptyState>
        )}

        {status === 'succeeded' && items.length > 0 && (
          <>
            <p data-testid="books-count" className="mb-4 text-sm text-stone-500">
              {items.length} {items.length === 1 ? 'libro' : 'libros'} en {selectedGenre} (máximo 10
              por género)
            </p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((book) => (
                <BookCard key={book.id} book={book} borrowers={borrowersByBook[book.id]} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
