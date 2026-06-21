import fs from 'fs';
import type { PoolOptions } from 'mysql2/promise';

/**
 * Build the TLS/SSL option for MySQL connections.
 *
 * Disabled by default (plain connection for local MySQL). Enable for managed
 * providers that require TLS (Aiven, TiDB Cloud, AWS RDS, etc.) by setting
 * DB_SSL=true.
 *
 * Supply the provider CA certificate one of two ways:
 * - DB_CA_CERT_PATH: path to a PEM file (e.g. ca.pem). Easiest for local dev.
 * - DB_CA_CERT: the PEM contents inline, as a single line using "\n" for
 *   newlines. Easiest for cloud hosts where you paste env vars.
 *
 * DB_SSL_REJECT_UNAUTHORIZED defaults to true. Set to "false" only as a last
 * resort if you cannot supply the CA certificate (less secure).
 */
export const getSslConfig = (): PoolOptions['ssl'] => {
  if (process.env.DB_SSL !== 'true') {
    return undefined;
  }

  let ca: string | undefined;
  if (process.env.DB_CA_CERT_PATH) {
    ca = fs.readFileSync(process.env.DB_CA_CERT_PATH, 'utf8');
  } else if (process.env.DB_CA_CERT) {
    ca = process.env.DB_CA_CERT.replace(/\\n/g, '\n');
  }

  return {
    ...(ca ? { ca } : {}),
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  };
};
