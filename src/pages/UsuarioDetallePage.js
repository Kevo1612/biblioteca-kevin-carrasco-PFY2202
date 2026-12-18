import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessage';
import { loadUserDetail, selectUserDetail } from '../features/details/detailsSlice';
import { formatDate, loanStatusLabel } from '../utils/format';
import NotFoundPage from './NotFoundPage';

// Detalle de un usuario (GraphQL): libros prestados con título, autor, ISBN y fechas.
export default function UsuarioDetallePage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const detail = useSelector(selectUserDetail);

  useEffect(() => {
    dispatch(loadUserDetail(id));
  }, [dispatch, id]);

  if (detail.id !== id || detail.status === 'loading') {
    return <Loading label="Cargando préstamos del usuario..." />;
  }

  if (detail.status === 'failed') {
    return <ErrorMessage message={detail.error} onRetry={() => dispatch(loadUserDetail(id))} />;
  }

  const user = detail.data;
  if (!user) {
    return <NotFoundPage message="No encontramos a este usuario." />;
  }

  return (
    <section>
      <Link to="/usuarios" className="text-sm font-medium text-slate-700 underline underline-offset-2">
        ← Volver a usuarios
      </Link>

      <h1 data-testid="detail-title" className="mt-3 font-serif text-3xl font-bold text-slate-900">
        {user.name}
      </h1>
      <p className="text-stone-600">
        {user.email} · Préstamos vigentes:{' '}
        <strong data-testid="user-active-loans">{user.activeLoans}</strong>
      </p>

      <h2 className="mt-8 mb-3 font-serif text-xl font-bold text-slate-900">Libros prestados</h2>
      {user.loans.length === 0 ? (
        <EmptyState>Este usuario aún no ha pedido libros.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-100 text-stone-600">
              <tr>
                <th scope="col" className="px-4 py-2.5">Libro</th>
                <th scope="col" className="px-4 py-2.5">Autor</th>
                <th scope="col" className="px-4 py-2.5">ISBN</th>
                <th scope="col" className="px-4 py-2.5">Préstamo</th>
                <th scope="col" className="px-4 py-2.5">Devolución</th>
                <th scope="col" className="px-4 py-2.5">Estado</th>
              </tr>
            </thead>
            <tbody>
              {user.loans.map((loan) => (
                <tr key={loan.id} data-testid="loan-row" className="border-t border-stone-100">
                  <td className="px-4 py-2.5 font-medium">
                    <Link to={`/libros/${loan.book.id}`} className="underline underline-offset-2">
                      {loan.book.title}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5">{loan.book.author}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{loan.book.isbn}</td>
                  <td className="px-4 py-2.5">{formatDate(loan.loanDate)}</td>
                  <td className="px-4 py-2.5">
                    {loan.returnDate
                      ? formatDate(loan.returnDate)
                      : `Pendiente (vence ${formatDate(loan.dueDate)})`}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      data-testid="loan-status"
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        loan.status === 'activo'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {loanStatusLabel(loan.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
