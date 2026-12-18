import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { ErrorMessage, Loading } from '../components/StatusMessage';
import { loadBookDetail, selectBookDetail } from '../features/details/detailsSlice';
import { formatDate } from '../utils/format';
import NotFoundPage from './NotFoundPage';

function CopyStat({ label, value, testId, tone }) {
  return (
    <div className={`rounded-xl border p-4 text-center ${tone}`}>
      <p className="text-3xl font-bold" data-testid={testId}>
        {value}
      </p>
      <p className="text-sm">{label}</p>
    </div>
  );
}

// Detalle de un libro (GraphQL): datos, copias y usuarios con copias prestadas.
export default function LibroDetallePage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const detail = useSelector(selectBookDetail);

  useEffect(() => {
    dispatch(loadBookDetail(id));
  }, [dispatch, id]);

  // Mientras el detalle en el store sea de otro libro, se muestra la carga.
  if (detail.id !== id || detail.status === 'loading') {
    return <Loading label="Cargando detalle del libro..." />;
  }

  if (detail.status === 'failed') {
    return <ErrorMessage message={detail.error} onRetry={() => dispatch(loadBookDetail(id))} />;
  }

  const book = detail.data;
  if (!book) {
    return <NotFoundPage message="No encontramos este libro en el catálogo." />;
  }

  return (
    <section>
      <Link to="/" className="text-sm font-medium text-slate-700 underline underline-offset-2">
        ← Volver al catálogo
      </Link>

      <h1 data-testid="detail-title" className="mt-3 font-serif text-3xl font-bold text-slate-900">
        {book.title}
      </h1>
      <p className="text-stone-600">
        {book.author} · <span className="font-medium">{book.genre}</span> · ISBN{' '}
        <span data-testid="detail-isbn">{book.isbn}</span>
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3 sm:max-w-xl">
        <CopyStat
          label="Totales"
          value={book.totalCopies}
          testId="total-copies"
          tone="border-stone-200 bg-white"
        />
        <CopyStat
          label="Prestadas"
          value={book.borrowedCopies}
          testId="borrowed-copies"
          tone="border-amber-200 bg-amber-50 text-amber-900"
        />
        <CopyStat
          label="Disponibles"
          value={book.availableCopies}
          testId="available-copies"
          tone="border-emerald-200 bg-emerald-50 text-emerald-900"
        />
      </div>

      <h2 className="mt-8 mb-3 font-serif text-xl font-bold text-slate-900">
        Usuarios con copias prestadas
      </h2>
      {book.borrowers.length === 0 ? (
        <p data-testid="no-borrowers" className="text-stone-500">
          Todas las copias están disponibles.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-100 text-stone-600">
              <tr>
                <th scope="col" className="px-4 py-2.5">Usuario</th>
                <th scope="col" className="px-4 py-2.5">Correo</th>
                <th scope="col" className="px-4 py-2.5">Fecha de préstamo</th>
                <th scope="col" className="px-4 py-2.5">Fecha de devolución</th>
              </tr>
            </thead>
            <tbody>
              {book.borrowers.map((loan) => (
                <tr key={loan.id} data-testid="borrower-row" className="border-t border-stone-100">
                  <td className="px-4 py-2.5 font-medium">
                    <Link to={`/usuarios/${loan.user.id}`} className="underline underline-offset-2">
                      {loan.user.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-stone-600">{loan.user.email}</td>
                  <td className="px-4 py-2.5">{formatDate(loan.loanDate)}</td>
                  <td className="px-4 py-2.5">{formatDate(loan.dueDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
