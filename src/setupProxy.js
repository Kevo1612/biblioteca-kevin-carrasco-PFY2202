const { createProxyMiddleware } = require('http-proxy-middleware');

// Redirige /api (REST) y /graphql al backend mock durante el desarrollo.
// Así el frontend usa rutas relativas y no necesita configurar CORS.
const target = process.env.MOCK_API_URL || 'http://127.0.0.1:4000';

module.exports = function setupProxy(app) {
  app.use(['/api', '/graphql'], createProxyMiddleware({ target, changeOrigin: true }));
};
