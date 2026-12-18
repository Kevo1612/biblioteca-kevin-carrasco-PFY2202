// Pruebas E2E de la biblioteca "Lecturas para Todos".
// Se ejecutan contra la app real (React) y el backend mock real (REST + GraphQL en el puerto 4000).

describe('Catálogo de libros (REST + GraphQL)', () => {
  beforeEach(() => {
    cy.visitHome();
  });

  it('muestra los géneros y un máximo de 10 libros por género', () => {
    ['Novela', 'Ciencia ficción', 'Fantasía', 'Misterio', 'Historia', 'Poesía'].forEach((genre) => {
      cy.get(`[data-testid="genre-${genre}"]`).should('be.visible');
    });

    // Novela tiene 12 libros en el backend, pero solo se listan 10.
    cy.get('[data-testid="book-card"]').should('have.length', 10);
    cy.get('[data-testid="books-count"]').should('contain', '10 libros en Novela');
  });

  it('muestra título, autor, ISBN, copias y usuarios con copias prestadas', () => {
    cy.get('[data-testid="book-card"]')
      .first()
      .within(() => {
        cy.contains('Las calles del olvido');
        cy.contains('Marta Ibarra');
        cy.get('[data-testid="book-isbn"]').should('have.text', '978-956-100037-7');
        cy.get('[data-testid="borrowed-copies"]').should('have.text', '3');
        cy.get('[data-testid="available-copies"]').should('have.text', '0');
        cy.get('[data-testid="sold-out"]').should('contain', 'Sin copias disponibles');
        cy.get('[data-testid="borrower-item"]').should('have.length', 3);
        cy.contains('Camila Soto');
        cy.contains('Matías Rojas');
        cy.contains('Diego Contreras');
      });
  });

  it('filtra los libros por género literario', () => {
    cy.get('[data-testid="genre-Misterio"]').click();

    cy.get('[data-testid="books-count"]').should('contain', '6 libros en Misterio');
    cy.get('[data-testid="book-card"]').should('have.length', 6);
    cy.contains('El crimen de la calle Larga').should('be.visible');
    cy.contains('Las calles del olvido').should('not.exist');

    cy.get('[data-testid="genre-Poesía"]').click();
    cy.get('[data-testid="book-card"]').should('have.length', 5);
    cy.get('[data-testid="genre-Poesía"]').should('have.attr', 'aria-pressed', 'true');
  });

  it('muestra libros con copias disponibles sin la alerta de agotado', () => {
    cy.contains('[data-testid="book-card"]', 'Memorias de un faro').within(() => {
      cy.get('[data-testid="borrowed-copies"]').should('have.text', '0');
      cy.get('[data-testid="available-copies"]').should('have.text', '3');
      cy.get('[data-testid="sold-out"]').should('not.exist');
      cy.get('[data-testid="no-borrowers"]').should('contain', 'Sin copias prestadas');
    });
  });
});

describe('Detalle de un libro (GraphQL)', () => {
  it('muestra las copias y los usuarios con copias prestadas, y permite volver', () => {
    cy.visitHome();
    cy.get('[data-testid="book-detail-link"]').first().click();

    cy.url().should('include', '/libros/1');
    cy.get('[data-testid="detail-title"]').should('have.text', 'Las calles del olvido');
    cy.get('[data-testid="total-copies"]').should('have.text', '3');
    cy.get('[data-testid="borrowed-copies"]').should('have.text', '3');
    cy.get('[data-testid="available-copies"]').should('have.text', '0');
    cy.get('[data-testid="borrower-row"]').should('have.length', 3);
    cy.contains('[data-testid="borrower-row"]', 'Camila Soto').should('contain', '01-12-2026');

    cy.contains('Volver al catálogo').click();
    cy.get('[data-testid="book-card"]').should('have.length', 10);
  });

  it('indica cuando todas las copias están disponibles', () => {
    cy.visit('/libros/5');

    cy.get('[data-testid="detail-title"]').should('have.text', 'Memorias de un faro');
    cy.get('[data-testid="no-borrowers"]').should('contain', 'Todas las copias están disponibles.');
  });

  it('muestra una página de no encontrado si el libro no existe', () => {
    cy.visit('/libros/999');

    cy.get('[data-testid="not-found"]').should('contain', 'No encontramos este libro');
  });
});

describe('Usuarios y sus libros prestados', () => {
  it('lista los usuarios y muestra los libros prestados de uno de ellos', () => {
    cy.visitHome();
    cy.get('[data-testid="nav-usuarios"]').click();

    cy.get('[data-testid="user-card"]').should('have.length', 10);
    cy.contains('[data-testid="user-card"]', 'Camila Soto')
      .find('[data-testid="user-detail-link"]')
      .click();

    cy.url().should('include', '/usuarios/1');
    cy.get('[data-testid="detail-title"]').should('have.text', 'Camila Soto');
    cy.get('[data-testid="loan-row"]').should('have.length', 5);
    cy.get('[data-testid="loan-status"]').filter(':contains("Prestado")').should('have.length', 3);
    cy.get('[data-testid="loan-status"]').filter(':contains("Devuelto")').should('have.length', 2);
    cy.contains('[data-testid="loan-row"]', 'Las calles del olvido')
      .should('contain', 'Marta Ibarra')
      .and('contain', '978-956-100037-7')
      .and('contain', '01-12-2026')
      .and('contain', 'Pendiente (vence 15-12-2026)');
  });

  it('navega desde el préstamo de un usuario al detalle del libro', () => {
    cy.visit('/usuarios/1');

    cy.contains('[data-testid="loan-row"]', 'Colonia Andrómeda').find('a').click();

    cy.url().should('include', '/libros/13');
    cy.get('[data-testid="detail-title"]').should('have.text', 'Colonia Andrómeda');
  });

  it('muestra una página de no encontrado si el usuario no existe', () => {
    cy.visit('/usuarios/999');

    cy.get('[data-testid="not-found"]').should('contain', 'No encontramos a este usuario');
  });
});

describe('Manejo de errores', () => {
  it('muestra un error y permite reintentar cuando falla la API REST de libros', () => {
    cy.intercept('GET', '/api/books*', { statusCode: 500, body: {} });
    cy.visit('/');

    cy.get('[data-testid="error-message"]').should('contain', 'No se pudieron cargar los libros.');

    // Se restablece el comportamiento normal y se reintenta.
    cy.intercept('GET', '/api/books*', (req) => req.continue());
    cy.get('[data-testid="retry-button"]').click();
    cy.get('[data-testid="book-card"]').should('have.length', 10);
  });

  it('muestra un error cuando falla el servicio GraphQL', () => {
    cy.intercept('POST', '/graphql', { statusCode: 500, body: {} });
    cy.visit('/libros/1');

    cy.get('[data-testid="error-message"]').should(
      'contain',
      'No se pudo comunicar con el servicio GraphQL.'
    );
  });
});

describe('Navegación y diseño responsivo', () => {
  it('muestra una página 404 en rutas desconocidas', () => {
    cy.visit('/ruta-inexistente');

    cy.get('[data-testid="not-found"]').should('contain', 'La página que buscas no existe.');
    cy.contains('Volver al catálogo').click();
    cy.get('[data-testid="book-card"]').should('have.length.greaterThan', 0);
  });

  it('en pantallas pequeñas el menú se despliega con el botón', () => {
    cy.viewport('iphone-x');
    cy.visitHome();

    cy.get('[data-testid="main-nav"]').should('not.be.visible');
    cy.get('[data-testid="menu-toggle"]').click().should('have.attr', 'aria-expanded', 'true');
    cy.get('[data-testid="main-nav"]').should('be.visible');

    cy.get('[data-testid="nav-usuarios"]').click();
    cy.url().should('include', '/usuarios');
    cy.get('[data-testid="main-nav"]').should('not.be.visible');
  });

  it('en pantallas grandes el menú está siempre visible', () => {
    cy.viewport(1280, 800);
    cy.visitHome();

    cy.get('[data-testid="menu-toggle"]').should('not.be.visible');
    cy.get('[data-testid="main-nav"]').should('be.visible');
  });
});
