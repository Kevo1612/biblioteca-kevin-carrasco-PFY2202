# Lecturas para Todos – Sistema de gestión de préstamos

Aplicación web para consultar el catálogo, la disponibilidad de copias y los préstamos de la biblioteca **"Lecturas para Todos"**.
Evaluación Final Transversal – Desarrollo Frontend II (PFY2202).

**Autor:** Kevin Carrasco

![Catálogo de libros](docs/capturas/01-catalogo-novela.png)

## Caso

La biblioteca aumentó su colección y sus usuarios, y la gestión manual de préstamos se volvió compleja. Este sistema permite **visualizar** (solo lectura) la información de forma eficiente. No tiene login y no crea, modifica ni elimina datos.

## Requerimientos y cómo se cumplen

| Requerimiento | Implementación |
|---|---|
| Ver usuarios con los libros que han solicitado (nombre, título, autor, ISBN, fechas de préstamo y devolución) | Páginas **Usuarios** (`/usuarios`) y **Detalle de usuario** (`/usuarios/:id`) |
| Filtrar libros por género, máximo 10 por género | Página principal (`/`): filtro por género; el backend limita la respuesta a 10 libros (Novela tiene 12 en el backend y solo se listan 10) |
| Por libro: copias prestadas y disponibles, título, autor, ISBN | `BookCard` y **Detalle de libro** (`/libros/:id`) |
| Por libro: usuarios con copias actualmente prestadas | Se muestran en cada tarjeta y en el detalle del libro, con su fecha de devolución |
| HTML, JavaScript, CSS, React y Tailwind CSS | React 18 + Tailwind CSS 3 (diseño responsivo, menú móvil) |
| Comunicación con el backend vía REST y GraphQL (backend mock) | Servidor Express mock en `server/` con endpoints REST y un esquema GraphQL |
| React Router y React Redux | Rutas con React Router 6; estado con Redux Toolkit + React Redux |
| Pruebas unitarias con Jest + React Testing Library (> 70 %) | 73 pruebas, cobertura 100 % (ver más abajo) |
| Pruebas E2E con Cypress (> 50 %) | 15 pruebas E2E con medición de cobertura (ver más abajo) |
| Sin login, solo lectura | Se entra directo al catálogo; solo hay consultas (GET / query) |

## Tecnologías

React 18 · React Router 6 · Redux Toolkit + React Redux · Tailwind CSS 3 · Express (backend mock) · GraphQL (`graphql` + `graphql-http`) · Jest · React Testing Library · MSW · Cypress · ESLint · GitHub Actions.

## Arquitectura

```
┌──────────────────────────┐   /api/*  (REST)     ┌─────────────────────────┐
│ Frontend React (:3000)   │ ───────────────────▶ │ Backend mock (:4000)    │
│ Router · Redux · Tailwind│   /graphql (GraphQL) │ Express + GraphQL       │
│ (proxy en desarrollo)    │ ◀─────────────────── │ Datos en memoria        │
└──────────────────────────┘                      └─────────────────────────┘
```

En desarrollo, `src/setupProxy.js` redirige `/api` y `/graphql` al backend mock, por lo que el frontend usa rutas relativas.

### Qué usa REST y qué usa GraphQL

| Tecnología | Endpoint / operación | Uso en el frontend |
|---|---|---|
| REST | `GET /api/genres` | Lista de géneros para el filtro |
| REST | `GET /api/books?genre=Novela&limit=10` | Libros del género con copias totales, prestadas y disponibles (máximo 10) |
| REST | `GET /api/users` | Listado de usuarios con préstamos vigentes |
| GraphQL | `BorrowersByBooks(bookIds)` | Usuarios con copias prestadas de **todos** los libros listados, en una sola consulta |
| GraphQL | `BookDetail(id)` | Detalle de un libro y sus prestatarios |
| GraphQL | `UserDetail(id)` | Préstamos de un usuario con los datos de cada libro y las fechas |

Ejemplo de consulta GraphQL (`POST /graphql`):

```graphql
query UserDetail($id: ID!) {
  userDetail(id: $id) {
    name
    activeLoans
    loans { loanDate dueDate returnDate status book { title author isbn } }
  }
}
```

### Estado global (Redux)

| Slice | Contenido | Acciones asíncronas |
|---|---|---|
| `books` | Géneros, género seleccionado, libros y prestatarios | `loadGenres`, `loadBooks` (REST + GraphQL) |
| `users` | Lista de usuarios | `loadUsers` |
| `details` | Detalle del libro y del usuario visibles | `loadBookDetail`, `loadUserDetail` |

Cada slice maneja los estados *cargando*, *éxito* y *error* (con botón **Reintentar**) e ignora respuestas desactualizadas (por ejemplo, si el usuario cambia de género antes de que termine la carga anterior).

### Rutas (React Router)

| Ruta | Página |
|---|---|
| `/` | Catálogo de libros por género |
| `/libros/:id` | Detalle de un libro |
| `/usuarios` | Listado de usuarios |
| `/usuarios/:id` | Préstamos de un usuario |
| `*` | Página no encontrada |

## Estructura del proyecto

```
├── server/                  Backend mock (Express): data.js, schema.js (GraphQL), app.js, index.js
├── src/
│   ├── app/store.js         Store de Redux
│   ├── features/            Slices: books, users, details
│   ├── services/api.js      Llamadas REST y GraphQL
│   ├── components/          Layout, Navbar, GenreFilter, BookCard, BorrowerList, StatusMessage
│   ├── pages/               LibrosPage, LibroDetallePage, UsuariosPage, UsuarioDetallePage, NotFoundPage
│   ├── mocks/               MSW + datos de prueba (solo para Jest)
│   ├── utils/format.js      Formato de fechas y estados
│   ├── setupProxy.js        Proxy de desarrollo hacia el backend mock
│   └── __tests__/           Pruebas unitarias
├── cypress/e2e/             Pruebas end-to-end
├── docs/                    Capturas de pantalla
└── .github/workflows/       Integración continua
```

## Instalación y ejecución

Requisitos: **Node.js 18 o superior** y npm.

```bash
npm install
npm run dev
```

`npm run dev` levanta el backend mock (http://localhost:4000) y la aplicación (http://localhost:3000) en la misma terminal.

Alternativa con dos terminales:

```bash
# Terminal 1 – backend mock
npm run mock-server

# Terminal 2 – frontend
npm start
```

Para probar el backend directamente: http://localhost:4000/api/genres y http://localhost:4000/api/books?genre=Novela.

### Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Backend mock + frontend |
| `npm run mock-server` | Solo el backend mock (puerto 4000) |
| `npm start` | Solo el frontend (puerto 3000) |
| `npm run build` | Build de producción |
| `npm test` | Pruebas unitarias en modo watch |
| `npm run test:coverage` | Pruebas unitarias con reporte de cobertura |
| `npm run lint` | ESLint (0 advertencias permitidas) |
| `npm run e2e` | Levanta backend y frontend y ejecuta Cypress en modo headless |
| `npm run e2e:coverage` | Igual que `e2e`, con el código instrumentado, y muestra la cobertura E2E |
| `npm run e2e:check` | Verifica que la cobertura E2E sea al menos 50 % |
| `npm run cypress:open` | Abre la interfaz de Cypress (con `npm run dev` corriendo) |

## Pruebas unitarias (Jest + React Testing Library + MSW)

```bash
npm run test:coverage
```

- **73 pruebas** en `src/__tests__/`: servicios REST y GraphQL, slices de Redux, componentes y páginas (flujos completos con router y store), incluyendo casos de error, listas vacías, recursos inexistentes y reintentos.
- Las llamadas HTTP se simulan con **MSW** (`src/mocks/`); `onUnhandledRequest: 'error'` hace fallar cualquier petición no simulada.
- **Cobertura: 100 % en sentencias, funciones y líneas** (99 % en ramas). El umbral mínimo configurado es 70 % (`coverageThreshold` en `package.json`): si baja, el comando falla.
- Solo se excluye de la cobertura `src/index.js` (punto de entrada) y `src/setupProxy.js` (configuración del servidor de desarrollo).

## Pruebas end-to-end (Cypress)

```bash
npm run e2e            # ejecuta las pruebas
npm run e2e:coverage   # ejecuta las pruebas y muestra la cobertura E2E
npm run e2e:check      # falla si la cobertura E2E es menor al 50 %
```

Antes de ejecutar `e2e` o `e2e:coverage`, los puertos 3000 y 4000 deben estar libres (cierra `npm run dev`). Estos comandos levantan solos el backend mock y el frontend, ejecutan Cypress y los cierran al terminar. Si la cobertura sale vacía, borra las carpetas `node_modules/.cache` y `.nyc_output` y vuelve a ejecutar.

Los flujos están en `cypress/e2e/biblioteca.cy.js` (**15 pruebas**, selectores `data-testid`), y se ejecutan contra la aplicación real y el backend mock real:

| Grupo | Qué valida |
|---|---|
| Catálogo | Géneros visibles, máximo 10 libros por género, datos de cada tarjeta, copias prestadas/disponibles, usuarios con copias prestadas, filtro por género |
| Detalle de libro | Datos y copias vía GraphQL, tabla de prestatarios, libro sin préstamos, libro inexistente |
| Usuarios | Listado, préstamos de un usuario con fechas y estado, navegación al libro, usuario inexistente |
| Errores | Falla de la API REST con reintento; falla de GraphQL |
| Navegación y responsivo | Página 404, menú desplegable en móvil, menú visible en escritorio |

**Cobertura E2E:** el frontend se instrumenta con Istanbul (`babel-plugin-istanbul`, vía CRACO, solo con `npm run start:coverage`) y `@cypress/code-coverage` recolecta la cobertura durante la ejecución. El reporte queda en `coverage-e2e/` y el resumen se imprime en la terminal.

> Para ejecutar Cypress por primera vez se descarga su binario (unos 200 MB). Si la ventana de `cypress:open` aparece en blanco en Windows, ejecuta antes `$env:ELECTRON_EXTRA_LAUNCH_ARGS="--disable-gpu"` en PowerShell; `npm run e2e` no se ve afectado.

## Linting e integración continua

- **ESLint** configurado en `package.json` (`react-app`, `react-app/jest` y reglas propias). `.vscode/settings.json` corrige automáticamente al guardar.
- **GitHub Actions** (`.github/workflows/ci.yml`): en cada push ejecuta lint, pruebas unitarias con cobertura, build, y las pruebas E2E con verificación de cobertura mínima.

## Capturas

| Filtro por género | Detalle de libro |
|---|---|
| ![Filtro](docs/capturas/02-filtro-ciencia-ficcion.png) | ![Detalle de libro](docs/capturas/03-detalle-libro.png) |

| Usuarios | Préstamos de un usuario |
|---|---|
| ![Usuarios](docs/capturas/04-usuarios.png) | ![Detalle de usuario](docs/capturas/05-detalle-usuario.png) |

| Manejo de errores | Móvil |
|---|---|
| ![Error](docs/capturas/06-error-con-reintento.png) | <img src="docs/capturas/08-movil-menu.png" width="260" alt="Menú móvil"> |

## Datos de ejemplo

El backend mock contiene 43 libros en 6 géneros (Novela, Ciencia ficción, Fantasía, Misterio, Historia y Poesía), 10 usuarios y 42 préstamos (30 vigentes y 12 devueltos). Todos los datos son ficticios.
