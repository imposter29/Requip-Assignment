import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { morganStream } from './utils/logger';
import { errorHandler, notFound } from './middleware/error.middleware';
import userRoutes from './models/user.routes';

/**
 * Build and configure the Express application.
 */
export const createApp = (): Application => {
  const app = express();

  // Security headers.
  app.use(helmet());

  // CORS — restricted to the configured frontend origin.
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    })
  );

  // Body parsing with a small size limit.
  app.use(express.json({ limit: '10kb' }));

  // HTTP request logging piped through Winston.
  const morganFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
  app.use(morgan(morganFormat, { stream: morganStream }));

  // Health check.
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  // Rate limiting on the API surface.
  const apiLimiter = rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests, please try again later.',
    },
  });
  app.use('/api', apiLimiter);

  // Feature routes.
  app.use('/api/users', userRoutes);

  // 404 + centralized error handling (must be last).
  app.use(notFound);
  app.use(errorHandler);

  return app;
};

export default createApp;
