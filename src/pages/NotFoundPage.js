import { Link } from 'react-router-dom';

export default function NotFoundPage({ message = 'La página que buscas no existe.' }) {
  return (
    <section data-testid="not-found" className="py-16 text-center">
      <h1 className="font-serif text-3xl font-bold text-slate-900">No encontrado</h1>
      <p className="mt-2 text-stone-600">{message}</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-amber-300 hover:bg-slate-800"
      >
        Volver al catálogo
      </Link>
    </section>
  );
}
