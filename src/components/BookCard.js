import { Link } from 'react-router-dom';
import { borrowedPercentage } from '../utils/format';
import BorrowerList from './BorrowerList';

// Tarjeta de un libro: datos básicos, copias prestadas/disponibles y usuarios con copias prestadas.
export default function BookCard({ book, borrowers }) {
  const soldOut = book.availableCopies === 0;
  const percentage = borrowedPercentage(book.borrowedCopies, book.totalCopies);

  return (
    <article
      data-testid="book-card"
      className="flex flex-col rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
    >
      <span className="mb-2 w-fit rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
        {book.genre}
      </span>

      <h3 className="font-serif text-lg font-bold leading-snug text-slate-900">
        <Link to={`/libros/${book.id}`} className="hover:underline">
          {book.title}
        </Link>
      </h3>
      <p className="text-sm text-stone-600">{book.author}</p>
      <p className="mt-1 text-xs text-stone-500">
        ISBN: <span data-testid="book-isbn">{book.isbn}</span>
      </p>

      <div className="mt-4">
        <div className="flex justify-between text-sm">
          <span>
            Prestadas: <strong data-testid="borrowed-copies">{book.borrowedCopies}</strong>
          </span>
          <span className={soldOut ? 'font-semibold text-red-700' : 'text-emerald-700'}>
            Disponibles: <strong data-testid="available-copies">{book.availableCopies}</strong>
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Copias prestadas"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percentage}
          className="mt-1.5 h-2 overflow-hidden rounded-full bg-emerald-100"
        >
          <div
            className={`h-full ${soldOut ? 'bg-red-600' : 'bg-amber-500'}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        {soldOut && (
          <p data-testid="sold-out" className="mt-1 text-xs font-medium text-red-700">
            Sin copias disponibles
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-stone-100 pt-3">
        <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
          Usuarios con copias prestadas
        </h4>
        <BorrowerList borrowers={borrowers} />
      </div>

      <Link
        to={`/libros/${book.id}`}
        aria-label={`Ver detalle de ${book.title}`}
        data-testid="book-detail-link"
        className="mt-4 self-start text-sm font-medium text-slate-900 underline underline-offset-2 hover:text-amber-700"
      >
        Ver detalle →
      </Link>
    </article>
  );
}
