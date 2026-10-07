const env = require('./src/config/env');
const logger = require('./src/utils/logger');
const { connectDb, closeDb } = require('./src/config/db');
const { connectRedis, closeRedis } = require('./src/config/redis');

let server;

const start = async () => {
  try {
    await connectDb();
    await connectRedis();
    const app = require('./src/app');

    server = app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT}`);
    });
  } catch (error) {
    logger.error({ err: error }, 'Server failed to start');
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  try {
    logger.info(`${signal} received; shutting down`);
    if (server) {
      server.close(async () => {
        await closeRedis();
        await closeDb();
        process.exit(0);
      });
    } else {
      await closeRedis();
      await closeDb();
      process.exit(0);
    }
  } catch (error) {
    logger.error({ err: error }, 'Graceful shutdown failed');
    process.exit(1);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start();
