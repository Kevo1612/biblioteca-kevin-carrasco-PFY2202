import '@cypress/code-coverage/support';

// Abre la página principal y espera a que la lista de libros esté cargada.
Cypress.Commands.add('visitHome', () => {
  cy.visit('/');
  cy.get('[data-testid="book-card"]').should('have.length.greaterThan', 0);
});
