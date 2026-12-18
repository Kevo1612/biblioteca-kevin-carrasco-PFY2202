import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

// Estructura común de todas las páginas: barra de navegación, contenido y pie.
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="border-t border-stone-200 py-4 text-center text-sm text-stone-500">
        Biblioteca Lecturas para Todos · Sistema de gestión de préstamos
      </footer>
    </div>
  );
}
