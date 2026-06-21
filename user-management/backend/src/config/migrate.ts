import 'dotenv/config';
import mysql from 'mysql2/promise';
import logger from '../utils/logger';
import { getSslConfig } from './ssl';

/**
 * Migration script.
 *
 * 1. Connects to MySQL (no database selected) and creates the database if it
 *    does not exist.
 * 2. Connects to the database and runs CREATE TABLE IF NOT EXISTS for `users`
 *    plus the required indexes.
 *
 * Runnable via `npm run migrate`.
 */

const DB_NAME = process.env.DB_NAME || 'user_management';

const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  primary_mobile VARCHAR(15) NOT NULL UNIQUE,
  secondary_mobile VARCHAR(15) NULL,
  aadhaar VARCHAR(12) NULL UNIQUE,
  pan VARCHAR(10) NULL UNIQUE,
  date_of_birth DATE NULL,
  place_of_birth VARCHAR(100) NULL,
  current_address TEXT NULL,
  permanent_address TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at DATETIME NULL,
  created_by VARCHAR(100) NULL,
  updated_by VARCHAR(100) NULL,
  INDEX idx_users_email (email),
  INDEX idx_users_primary_mobile (primary_mobile),
  INDEX idx_users_is_deleted (is_deleted),
  INDEX idx_users_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const migrate = async (): Promise<void> => {
  // Connect without selecting a database so we can create it if needed.
  const rootConnection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    ssl: getSslConfig(),
    multipleStatements: true,
  });

  try {
    await rootConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    );
    logger.info(`Database "${DB_NAME}" is ready.`);
    await rootConnection.query(`USE \`${DB_NAME}\`;`);
    await rootConnection.query(CREATE_TABLE_SQL);
    logger.info('Table "users" and indexes created successfully.');
  } finally {
    await rootConnection.end();
  }
};

migrate()
  .then(() => {
    logger.info('Migration completed.');
    process.exit(0);
  })
  .catch((err) => {
    logger.error('Migration failed.', err);
    process.exit(1);
  });
