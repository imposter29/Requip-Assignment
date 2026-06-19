import { Request, Response, NextFunction, RequestHandler } from 'express';
import logger from '../utils/logger';
import { sendError } from '../utils/response';

/**
 * Operational application error carrying an HTTP status code.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errors?: unknown[];

  constructor(message: string, statusCode = 500, isOperational = true, errors?: unknown[]) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.errors = errors;
    Object.setPrototypeOf(this, AppError.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Wrap an async route handler so rejected promises are forwarded to `next`.
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

/**
 * 404 handler for unmatched routes.
 */
export const notFound = (req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

/**
 * Centralized error handler. Must be registered last.
 */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error(`Non-operational error: ${err.message}`, err);
    } else {
      logger.warn(`AppError ${err.statusCode}: ${err.message}`);
    }
    sendError(res, err.message, err.statusCode, err.errors);
    return;
  }

  // Handle MySQL duplicate entry as a 409 conflict defensively.
  const mysqlErr = err as Error & { code?: string };
  if (mysqlErr.code === 'ER_DUP_ENTRY') {
    logger.warn(`Duplicate entry: ${err.message}`);
    sendError(res, 'A record with the provided unique value already exists.', 409);
    return;
  }

  logger.error(`Unhandled error: ${err.message}`, err);
  sendError(res, 'Internal server error', 500);
};
