// Datos de prueba para las pruebas unitarias (más pequeños que los del backend mock real).

export const genres = ['Novela', 'Ciencia ficción', 'Fantasía'];

const book = (id, title, author, isbn, genre, totalCopies, borrowedCopies) => ({
  id,
  title,
  author,
  isbn,
  genre,
  totalCopies,
  borrowedCopies,
  availableCopies: totalCopies - borrowedCopies,
});

const loan = (id, user, loanDate, dueDate) => ({
  id,
  loanDate,
  dueDate,
  status: 'activo',
  user,
});

const camila = { id: '1', name: 'Camila Soto', email: 'camila.soto@ejemplo.cl' };
const matias = { id: '2', name: 'Matías Rojas', email: 'matias.rojas@ejemplo.cl' };
const diego = { id: '6', name: 'Diego Contreras', email: 'diego.contreras@ejemplo.cl' };
const constanza = { id: '9', name: 'Constanza Silva', email: 'constanza.silva@ejemplo.cl' };

export const booksByGenre = {
  Novela: [
    book('1', 'Las calles del olvido', 'Marta Ibarra', '978-956-100037-7', 'Novela', 3, 3),
    book('4', 'La casa junto al río', 'Andrés Montoya', '978-956-100148-0', 'Novela', 4, 1),
    book('5', 'Memorias de un faro', 'Lucía Paredes', '978-956-100185-5', 'Novela', 3, 0),
  ],
  'Ciencia ficción': [
    book('13', 'Colonia Andrómeda', 'Sofía Quiroga', '978-956-100481-8', 'Ciencia ficción', 3, 2),
  ],
  Fantasía: [
    book('20', 'La corona de ceniza', 'Alejandra Cortés', '978-956-100740-6', 'Fantasía', 4, 1),
  ],
};

export const borrowersByBook = {
  '1': [
    loan('1', camila, '2026-12-01', '2026-12-15'),
    loan('2', matias, '2026-11-28', '2026-12-12'),
    loan('3', diego, '2026-12-05', '2026-12-19'),
  ],
  '4': [loan('4', matias, '2026-12-02', '2026-12-16')],
  '5': [],
  '13': [loan('5', camila, '2026-12-03', '2026-12-17'), loan('6', constanza, '2026-12-04', '2026-12-18')],
  '20': [loan('7', matias, '2026-12-05', '2026-12-19')],
};

export const bookDetails = Object.fromEntries(
  Object.values(booksByGenre)
    .flat()
    .map((item) => [item.id, { ...item, borrowers: borrowersByBook[item.id] }])
);

export const users = [
  { ...camila, activeLoans: 1, totalLoans: 2 },
  { ...matias, activeLoans: 3, totalLoans: 4 },
  { id: '10', name: 'Tomás Herrera', email: 'tomas.herrera@ejemplo.cl', activeLoans: 0, totalLoans: 0 },
];

export const userDetails = {
  '1': {
    ...camila,
    activeLoans: 1,
    loans: [
      {
        id: '1',
        loanDate: '2026-12-01',
        dueDate: '2026-12-15',
        returnDate: null,
        status: 'activo',
        book: booksByGenre.Novela[0],
      },
      {
        id: '10',
        loanDate: '2026-10-05',
        dueDate: '2026-10-19',
        returnDate: '2026-10-17',
        status: 'devuelto',
        book: booksByGenre.Novela[2],
      },
    ],
  },
  '10': { id: '10', name: 'Tomás Herrera', email: 'tomas.herrera@ejemplo.cl', activeLoans: 0, loans: [] },
};
