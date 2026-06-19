import 'dotenv/config';
import { createApp } from './app';
import { testConnection } from './config/database';
import logger from './utils/logger';

const PORT = Number(process.env.PORT) || 5000;

/**
 * Application entrypoint: verify the database is reachable before accepting
 * traffic, then start the HTTP server.
 */
const start = async (): Promise<void> => {
  try {
    await testConnection();
  } catch (err) {
    logger.error('Unable to connect to the database. Exiting.', err as Error);
    process.exit(1);
  }

  const app = createApp();
  app.listen(PORT, () => {
    logger.info(`Server listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
};

void start();
