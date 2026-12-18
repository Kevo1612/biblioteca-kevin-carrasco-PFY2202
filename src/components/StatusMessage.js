// Mensajes de estado reutilizables: cargando, error (con reintento) y vacío.
export function Loading({ label = 'Cargando...' }) {
  return (
    <p role="status" data-testid="loading" className="py-12 text-center text-stone-500">
      {label}
    </p>
  );
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div
      role="alert"
      data-testid="error-message"
      className="my-6 rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-800"
    >
      <p className="font-medium">{message}</p>
      {onRetry && (
        <button
          type="button"
          data-testid="retry-button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}

export function EmptyState({ children }) {
  return (
    <p
      data-testid="empty-state"
      className="rounded-xl border border-dashed border-stone-300 py-12 text-center text-stone-500"
    >
      {children}
    </p>
  );
}
