import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { setupStore } from './app/store';

// Flags de React Router v7 activados para evitar avisos de deprecación.
export const routerFuture = { v7_startTransition: true, v7_relativeSplatPath: true };

// Renderiza un componente con Redux (store nuevo) y Router en memoria.
export function renderWithProviders(ui, { route = '/', store = setupStore() } = {}) {
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]} future={routerFuture}>
          {ui}
        </MemoryRouter>
      </Provider>
    ),
  };
}
