// Datos ficticios de la biblioteca "Lecturas para Todos".
// Todo el backend es un mock: los datos viven en memoria y son de solo lectura.

const genres = ['Novela', 'Ciencia ficción', 'Fantasía', 'Misterio', 'Historia', 'Poesía'];

// Cada libro: [título, autor, copias totales].
const catalog = {
  Novela: [
    ['Las calles del olvido', 'Marta Ibarra', 3],
    ['El invierno de los almendros', 'Rodrigo Salinas', 2],
    ['Cartas desde el sur', 'Elena Bustos', 2],
    ['La casa junto al río', 'Andrés Montoya', 4],
    ['Memorias de un faro', 'Lucía Paredes', 3],
    ['Donde duermen los trenes', 'Héctor Lagos', 2],
    ['Un verano en Valparaíso', 'Paula Cifuentes', 3],
    ['La lluvia de abril', 'Gonzalo Reyes', 2],
    ['Hijos del desierto', 'Isabel Carvajal', 4],
    ['El peso de las palabras', 'Raúl Espinoza', 3],
    ['Cuaderno de pasajeros', 'Natalia Vidal', 2],
    ['Tierra de nadie', 'Felipe Aguirre', 3],
  ],
  'Ciencia ficción': [
    ['Colonia Andrómeda', 'Sofía Quiroga', 3],
    ['El último algoritmo', 'Martín Opazo', 2],
    ['Mareas de plasma', 'Carolina Ferrada', 3],
    ['Ciudad de cristal orbital', 'Ignacio Pinto', 2],
    ['Los archivos de Titán', 'Daniela Rivas', 4],
    ['Eco de un planeta muerto', 'Pablo Moraga', 2],
    ['Viajeros del tiempo quieto', 'Teresa Lira', 3],
  ],
  Fantasía: [
    ['La corona de ceniza', 'Alejandra Cortés', 4],
    ['El bosque de los susurros', 'Camilo Henríquez', 3],
    ['Dragones de la cordillera', 'Fernanda Olivares', 2],
    ['El mago sin sombra', 'Julián Escobar', 3],
    ['Reino de las tres lunas', 'Bárbara Tapia', 2],
    ['La espada del alba', 'Esteban Navarro', 3],
    ['Guardianes del umbral', 'Mónica Arce', 2],
  ],
  Misterio: [
    ['El crimen de la calle Larga', 'Verónica Salazar', 3],
    ['Nadie vio la luna', 'Cristóbal Mena', 2],
    ['La carta sin remitente', 'Antonia Valdés', 3],
    ['Sombras en el muelle', 'Joaquín Toro', 2],
    ['El archivo secreto', 'Renata Guzmán', 3],
    ['Un testigo incómodo', 'Samuel Peña', 2],
  ],
  Historia: [
    ['Chile en el siglo XIX', 'Patricio Ossa', 2],
    ['Rutas del salitre', 'Marcela Bravo', 3],
    ['Voces de la Colonia', 'Eduardo Lavín', 2],
    ['Los pueblos del sur', 'Gabriela Neira', 3],
    ['Crónica de un puerto', 'Hernán Zúñiga', 2],
    ['La república temprana', 'Ximena Acuña', 3],
  ],
  Poesía: [
    ['Versos de la marea', 'Clara Domínguez', 2],
    ['Tinta y ceniza', 'Mauricio Lobos', 2],
    ['Cántaro de silencio', 'Alba Contreras', 3],
    ['Poemas del altiplano', 'Nelson Cárdenas', 2],
    ['Lámparas de agosto', 'Rocío Maldonado', 2],
  ],
};

const users = [
  { id: '1', name: 'Camila Soto', email: 'camila.soto@ejemplo.cl' },
  { id: '2', name: 'Matías Rojas', email: 'matias.rojas@ejemplo.cl' },
  { id: '3', name: 'Valentina Pérez', email: 'valentina.perez@ejemplo.cl' },
  { id: '4', name: 'Sebastián Muñoz', email: 'sebastian.munoz@ejemplo.cl' },
  { id: '5', name: 'Javiera Fuentes', email: 'javiera.fuentes@ejemplo.cl' },
  { id: '6', name: 'Diego Contreras', email: 'diego.contreras@ejemplo.cl' },
  { id: '7', name: 'Francisca Araya', email: 'francisca.araya@ejemplo.cl' },
  { id: '8', name: 'Nicolás Vega', email: 'nicolas.vega@ejemplo.cl' },
  { id: '9', name: 'Constanza Silva', email: 'constanza.silva@ejemplo.cl' },
  { id: '10', name: 'Tomás Herrera', email: 'tomas.herrera@ejemplo.cl' },
];

// Calcula el dígito verificador de un ISBN-13 a partir de sus primeros 12 dígitos.
function isbnCheckDigit(first12) {
  const sum = first12
    .split('')
    .reduce((acc, digit, index) => acc + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
  return String((10 - (sum % 10)) % 10);
}

const books = [];
genres.forEach((genre) => {
  catalog[genre].forEach(([title, author, totalCopies]) => {
    const id = String(books.length + 1);
    const base = `978956${String(100000 + Number(id) * 37).padStart(6, '0')}`;
    const isbn = `${base.slice(0, 3)}-${base.slice(3, 6)}-${base.slice(6)}-${isbnCheckDigit(base)}`;
    books.push({ id, title, author, isbn, genre, totalCopies });
  });
});

// Suma días a una fecha ISO (AAAA-MM-DD) sin depender de la zona horaria.
function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Préstamos: [idUsuario, idLibro, fechaPréstamo, fechaDevolución real o null si sigue prestado].
// La fecha de vencimiento (dueDate) es siempre 14 días después del préstamo.
const loanRows = [
  // Préstamos vigentes.
  ['1', '1', '2026-12-01', null],
  ['2', '1', '2026-11-28', null],
  ['6', '1', '2026-12-05', null],
  ['3', '2', '2026-12-04', null],
  ['4', '2', '2026-11-30', null],
  ['5', '3', '2026-12-02', null],
  ['2', '4', '2026-12-02', null],
  ['6', '4', '2026-12-03', null],
  ['8', '4', '2026-12-06', null],
  ['7', '6', '2026-12-07', null],
  ['9', '8', '2026-12-08', null],
  ['8', '10', '2026-11-29', null],
  ['1', '13', '2026-12-03', null],
  ['9', '13', '2026-12-04', null],
  ['4', '14', '2026-12-07', null],
  ['10', '15', '2026-12-01', null],
  ['2', '20', '2026-12-05', null],
  ['3', '20', '2026-12-06', null],
  ['7', '20', '2026-12-02', null],
  ['5', '21', '2026-11-29', null],
  ['10', '21', '2026-12-08', null],
  ['8', '22', '2026-12-09', null],
  ['3', '27', '2026-12-04', null],
  ['9', '27', '2026-11-27', null],
  ['1', '28', '2026-12-06', null],
  ['4', '33', '2026-12-01', null],
  ['6', '33', '2026-12-02', null],
  ['7', '34', '2026-12-05', null],
  ['5', '39', '2026-12-08', null],
  ['10', '40', '2026-12-03', null],
  // Historial de préstamos ya devueltos.
  ['1', '5', '2026-10-05', '2026-10-17'],
  ['2', '7', '2026-10-12', '2026-10-30'],
  ['3', '9', '2026-10-20', '2026-11-02'],
  ['4', '16', '2026-10-08', '2026-10-21'],
  ['5', '17', '2026-10-15', '2026-11-01'],
  ['6', '23', '2026-11-02', '2026-11-14'],
  ['7', '29', '2026-10-25', '2026-11-08'],
  ['8', '35', '2026-11-05', '2026-11-18'],
  ['9', '41', '2026-10-30', '2026-11-12'],
  ['10', '3', '2026-10-10', '2026-10-24'],
  ['1', '20', '2026-11-03', '2026-11-16'],
  ['3', '1', '2026-10-01', '2026-10-15'],
];

const loans = loanRows.map(([userId, bookId, loanDate, returnDate], index) => ({
  id: String(index + 1),
  userId,
  bookId,
  loanDate,
  dueDate: addDays(loanDate, 14),
  returnDate,
  status: returnDate ? 'devuelto' : 'activo',
}));

const MAX_BOOKS_PER_GENRE = 10;

function findBook(id) {
  return books.find((book) => book.id === String(id)) || null;
}

function findUser(id) {
  return users.find((user) => user.id === String(id)) || null;
}

function activeLoansOfBook(bookId) {
  return loans.filter((loan) => loan.bookId === bookId && loan.status === 'activo');
}

// Libro con el resumen de sus copias (prestadas y disponibles).
function withCopies(book) {
  const borrowedCopies = activeLoansOfBook(book.id).length;
  return {
    ...book,
    borrowedCopies,
    availableCopies: book.totalCopies - borrowedCopies,
  };
}

// Máximo 10 libros por género, tal como exige el caso.
function listBooksByGenre(genre, limit) {
  const size = Math.min(Number(limit) || MAX_BOOKS_PER_GENRE, MAX_BOOKS_PER_GENRE);
  return books
    .filter((book) => book.genre === genre)
    .slice(0, size)
    .map(withCopies);
}

function listUsers() {
  return users.map((user) => ({
    ...user,
    activeLoans: loans.filter((loan) => loan.userId === user.id && loan.status === 'activo').length,
    totalLoans: loans.filter((loan) => loan.userId === user.id).length,
  }));
}

// Usuarios que tienen actualmente copias prestadas de un libro.
function getBorrowers(bookId) {
  return activeLoansOfBook(String(bookId)).map((loan) => ({
    id: loan.id,
    loanDate: loan.loanDate,
    dueDate: loan.dueDate,
    status: loan.status,
    user: findUser(loan.userId),
  }));
}

function getBookDetail(id) {
  const book = findBook(id);
  return book ? { ...withCopies(book), borrowers: getBorrowers(book.id) } : null;
}

function getUserDetail(id) {
  const user = findUser(id);
  if (!user) {
    return null;
  }
  const userLoans = loans
    .filter((loan) => loan.userId === user.id)
    .map((loan) => ({
      id: loan.id,
      loanDate: loan.loanDate,
      dueDate: loan.dueDate,
      returnDate: loan.returnDate,
      status: loan.status,
      book: findBook(loan.bookId),
    }));
  return {
    ...user,
    activeLoans: userLoans.filter((loan) => loan.status === 'activo').length,
    loans: userLoans,
  };
}

module.exports = {
  genres,
  books,
  users,
  loans,
  MAX_BOOKS_PER_GENRE,
  listBooksByGenre,
  listUsers,
  getBorrowers,
  getBookDetail,
  getUserDetail,
};
