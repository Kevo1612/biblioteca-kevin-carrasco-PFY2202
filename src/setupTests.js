import '@testing-library/jest-dom';
import { server } from './mocks/server';

// MSW intercepta todas las llamadas HTTP durante las pruebas unitarias.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
