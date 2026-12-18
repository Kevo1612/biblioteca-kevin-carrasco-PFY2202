import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Servidor de MSW para Jest (entorno Node).
export const server = setupServer(...handlers);
