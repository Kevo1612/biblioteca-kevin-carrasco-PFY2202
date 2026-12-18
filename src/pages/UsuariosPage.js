import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorMessage, Loading } from '../components/StatusMessage';
import { loadUsers, selectUsersState } from '../features/users/usersSlice';

// Listado de usuarios de la biblioteca (API REST) con su cantidad de préstamos.
export default function UsuariosPage() {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector(selectUsersState);

  useEffect(() => {
    dispatch(loadUsers());
  }, [dispatch]);

  return (
    <section>
      <h1 className="font-serif text-3xl font-bold text-slate-900">Usuarios</h1>
      <p className="mt-1 mb-6 text-stone-600">
        Socios de la biblioteca y los libros que tienen en préstamo.
      </p>

      {(status === 'idle' || status === 'loading') && <Loading label="Cargando usuarios..." />}

      {status === 'failed' && <ErrorMessage message={error} onRetry={() => dispatch(loadUsers())} />}

      {status === 'succeeded' && items.length === 0 && <EmptyState>No hay usuarios registrados.</EmptyState>}

      {status === 'succeeded' && items.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((user) => (
            <li
              key={user.id}
              data-testid="user-card"
              className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <h2 className="font-serif text-lg font-bold text-slate-900">{user.name}</h2>
              <p className="text-sm text-stone-500">{user.email}</p>
              <p className="mt-3 text-sm">
                Préstamos vigentes:{' '}
                <strong data-testid="user-active-loans">{user.activeLoans}</strong>
                <span className="text-stone-500"> · Historial: {user.totalLoans}</span>
              </p>
              <Link
                to={`/usuarios/${user.id}`}
                aria-label={`Ver préstamos de ${user.name}`}
                data-testid="user-detail-link"
                className="mt-3 inline-block text-sm font-medium text-slate-900 underline underline-offset-2 hover:text-amber-700"
              >
                Ver préstamos →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
