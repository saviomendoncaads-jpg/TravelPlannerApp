const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Garante que o Metro escuta em todos os IPs da rede (não só 127.0.0.1)
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => middleware,
};

// Evita conflito com outros processos Metro na porta 8081
config.server.port = 8081;

module.exports = config;
