'use strict';

const http = require('http');
const app = require('./app');
const config = require('./src/config');
const logger = require('./src/config/logger');
const { redis } = require('./src/config/redis');
const prisma = require('./src/config/database');
const socketSvc = require('./src/services/socketService');

const server = http.createServer(app);

// Init Socket.IO
socketSvc.init(server, config.cors.origins);

async function start() {
  try {
    // Test DB connection
    await prisma.$connect();
    logger.info('Database connected');

    // Connect Redis
    await redis.connect();

    server.listen(config.port, () => {
      logger.info(`🚗 GrabClone API running on port ${config.port} [${config.nodeEnv}]`);
      logger.info(`📡 Socket.IO ready`);
      logger.info(`🔗 Health: http://localhost:${config.port}/health`);
    });
  } catch (err) {
    logger.error('Failed to start server', { err: err.message });
    process.exit(1);
  }
}

// Graceful shutdown
async function shutdown(signal) {
  logger.info(`${signal} received — shutting down gracefully`);
  server.close(async () => {
    await prisma.$disconnect();
    await redis.quit();
    logger.info('Server closed');
    process.exit(0);
  });
  setTimeout(() => {
    logger.error('Forced shutdown');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason });
});

start();
