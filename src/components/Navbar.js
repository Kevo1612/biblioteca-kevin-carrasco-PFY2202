import { useState } from 'react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Libros', testId: 'nav-libros', end: true },
  { to: '/usuarios', label: 'Usuarios', testId: 'nav-usuarios', end: false },
];

// Barra de navegación responsiva: en pantallas pequeñas se despliega con un botón.
export default function Navbar() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-amber-500 text-slate-900' : 'text-slate-200 hover:bg-slate-800'
    }`;

  return (
    <header className="bg-slate-900 text-white shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-3 sm:px-6">
        <NavLink to="/" className="font-serif text-xl font-bold tracking-tight text-amber-300">
          Lecturas para Todos
        </NavLink>

        <button
          type="button"
          data-testid="menu-toggle"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="rounded-lg p-2 text-slate-200 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 md:hidden"
        >
          <span aria-hidden="true" className="block text-xl leading-none">
            {open ? '✕' : '☰'}
          </span>
        </button>

        <nav
          aria-label="Navegación principal"
          data-testid="main-nav"
          className={`${open ? 'block' : 'hidden'} w-full md:block md:w-auto`}
        >
          <ul className="mt-3 flex flex-col gap-1 md:mt-0 md:flex-row md:gap-2">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  data-testid={link.testId}
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
