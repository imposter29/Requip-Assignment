import winston from 'winston';

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Winston logger.
 * - Development: colorized, human-readable, level `debug`.
 * - Production: JSON, level `warn`.
 */
const logger = winston.createLogger({
  level: isProduction ? 'warn' : 'debug',
  format: isProduction
    ? winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      )
    : winston.format.combine(
        winston.format.colorize(),
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.printf(({ timestamp, level, message, stack }) => {
          return `${timestamp} ${level}: ${stack || message}`;
        })
      ),
  transports: [new winston.transports.Console()],
});

/**
 * Stream adapter so morgan can pipe HTTP logs through winston.
 */
export const morganStream = {
  write: (message: string): void => {
    logger.info(message.trim());
  },
};

export default logger;
