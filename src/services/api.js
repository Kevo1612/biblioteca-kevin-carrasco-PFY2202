const GRAPHQL_URL = '/graphql';

export const BORROWERS_QUERY = `
  query BorrowersByBooks($bookIds: [ID!]!) {
    borrowersByBooks(bookIds: $bookIds) {
      bookId
      borrowers {
        id
        loanDate
        dueDate
        status
        user {
          id
          name
          email
        }
      }
    }
  }
`;

export const BOOK_DETAIL_QUERY = `
  query BookDetail($id: ID!) {
    bookDetail(id: $id) {
      id
      title
      author
      isbn
      genre
      totalCopies
      borrowedCopies
      availableCopies
      borrowers {
        id
        loanDate
        dueDate
        status
        user {
          id
          name
          email
        }
      }
    }
  }
`;

export const USER_DETAIL_QUERY = `
  query UserDetail($id: ID!) {
    userDetail(id: $id) {
      id
      name
      email
      activeLoans
      loans {
        id
        loanDate
        dueDate
        returnDate
        status
        book {
          id
          title
          author
          isbn
          genre
        }
      }
    }
  }
`;

// Hace una petición GET a la API REST y devuelve el JSON de la respuesta.
async function getJson(url, errorMessage) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(errorMessage);
  }
  return response.json();
}

// Ejecuta una consulta GraphQL y devuelve su propiedad "data".
async function graphqlRequest(operationName, query, variables) {
  const response = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operationName, query, variables }),
  });
  if (!response.ok) {
    throw new Error('No se pudo comunicar con el servicio GraphQL.');
  }
  const payload = await response.json();
  if (payload.errors && payload.errors.length > 0) {
    throw new Error(payload.errors[0].message);
  }
  return payload.data;
}

// ----- REST -----

export function fetchGenres() {
  return getJson('/api/genres', 'No se pudieron cargar los géneros.');
}

export function fetchBooksByGenre(genre) {
  return getJson(
    `/api/books?genre=${encodeURIComponent(genre)}&limit=10`,
    'No se pudieron cargar los libros.'
  );
}

export function fetchUsers() {
  return getJson('/api/users', 'No se pudieron cargar los usuarios.');
}

// ----- GraphQL -----

export async function fetchBorrowers(bookIds) {
  const data = await graphqlRequest('BorrowersByBooks', BORROWERS_QUERY, { bookIds });
  return data.borrowersByBooks;
}

export async function fetchBookDetail(id) {
  const data = await graphqlRequest('BookDetail', BOOK_DETAIL_QUERY, { id });
  return data.bookDetail;
}

export async function fetchUserDetail(id) {
  const data = await graphqlRequest('UserDetail', USER_DETAIL_QUERY, { id });
  return data.userDetail;
}
