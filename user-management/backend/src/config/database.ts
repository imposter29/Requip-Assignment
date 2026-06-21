import mysql from 'mysql2/promise';
import logger from '../utils/logger';
import { getSslConfig } from './ssl';

/**
 * Shared MySQL connection pool (mysql2/promise).
 */
export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'user_management',
  ssl: getSslConfig(),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  namedPlaceholders: false,
});

/**
 * Verify the database is reachable. Throws on failure.
 */
export const testConnection = async (): Promise<void> => {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    logger.info('Database connection established successfully.');
  } finally {
    connection.release();
  }
};

export default pool;
