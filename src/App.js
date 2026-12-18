import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import LibroDetallePage from './pages/LibroDetallePage';
import LibrosPage from './pages/LibrosPage';
import NotFoundPage from './pages/NotFoundPage';
import UsuarioDetallePage from './pages/UsuarioDetallePage';
import UsuariosPage from './pages/UsuariosPage';

// Rutas de la aplicación. El Router y el Provider de Redux se agregan en index.js (o en las pruebas).
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<LibrosPage />} />
        <Route path="libros/:id" element={<LibroDetallePage />} />
        <Route path="usuarios" element={<UsuariosPage />} />
        <Route path="usuarios/:id" element={<UsuarioDetallePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
