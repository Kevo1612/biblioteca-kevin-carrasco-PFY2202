const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:3000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    defaultCommandTimeout: 8000,
    video: false,
    setupNodeEvents(on, config) {
      // Recolecta la cobertura E2E (el código se instrumenta con npm run start:coverage).
      require('@cypress/code-coverage/task')(on, config);
      return config;
    },
  },
});
