import { Link } from 'react-router-dom';
import { formatDate } from '../utils/format';

// Lista de usuarios que tienen actualmente copias prestadas de un libro.
export default function BorrowerList({ borrowers = [] }) {
  if (borrowers.length === 0) {
    return (
      <p data-testid="no-borrowers" className="text-sm text-stone-500">
        Sin copias prestadas.
      </p>
    );
  }

  return (
    <ul className="space-y-1">
      {borrowers.map((loan) => (
        <li
          key={loan.id}
          data-testid="borrower-item"
          className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm"
        >
          <Link
            to={`/usuarios/${loan.user.id}`}
            className="font-medium text-slate-800 underline-offset-2 hover:underline"
          >
            {loan.user.name}
          </Link>
          <span className="text-stone-500">devuelve el {formatDate(loan.dueDate)}</span>
        </li>
      ))}
    </ul>
  );
}
