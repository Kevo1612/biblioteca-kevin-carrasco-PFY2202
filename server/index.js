const { createApp } = require('./app');

const PORT = process.env.PORT || 4000;

createApp().listen(PORT, () => {
  console.log(`Backend mock escuchando en http://localhost:${PORT}`);
  console.log(`  REST:    http://localhost:${PORT}/api/books?genre=Novela`);
  console.log(`  GraphQL: http://localhost:${PORT}/graphql`);
});
