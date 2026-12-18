// Configuración de CRACO: solo se usa para instrumentar el código con Istanbul
// cuando se mide la cobertura E2E (npm run start:coverage).
const coverage = process.env.COVERAGE === 'true';

module.exports = {
  babel: {
    plugins: coverage ? ['istanbul'] : [],
    loaderOptions: (options) => {
      if (coverage) {
        options.cacheDirectory = false;
      }
      return options;
    },
  },
  webpack: {
    configure: (webpackConfig) => {
      // El caché de webpack puede servir código sin instrumentar
      // guardado por un "npm start" anterior.
      if (coverage) {
        webpackConfig.cache = false;
      }
      return webpackConfig;
    },
  },
};
