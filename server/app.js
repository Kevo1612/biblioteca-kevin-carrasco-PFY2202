const express = require('express');
const { createHandler } = require('graphql-http/lib/use/express');
const data = require('./data');
const { schema, rootValue } = require('./schema');

// Crea la aplicación Express del backend mock: API REST en /api y GraphQL en /graphql.
function createApp() {
  const app = express();

  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    return next();
  });

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.get('/api/genres', (req, res) => res.json(data.genres));

  // GET /api/books?genre=Novela&limit=10 (máximo 10 libros por género).
  app.get('/api/books', (req, res) => {
    const { genre, limit } = req.query;
    if (!genre) {
      return res.status(400).json({ error: 'El parámetro "genre" es obligatorio.' });
    }
    if (!data.genres.includes(genre)) {
      return res.status(404).json({ error: `El género "${genre}" no existe.` });
    }
    return res.json(data.listBooksByGenre(genre, limit));
  });

  app.get('/api/users', (req, res) => res.json(data.listUsers()));

  app.all('/graphql', createHandler({ schema, rootValue }));

  return app;
}

module.exports = { createApp };
