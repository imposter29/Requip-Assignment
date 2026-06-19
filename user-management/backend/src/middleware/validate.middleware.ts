import { Request, Response, NextFunction, RequestHandler } from 'express';
import { Schema } from 'joi';
import { AppError } from './error.middleware';

type ValidationSource = 'body' | 'query';

/**
 * Build an Express middleware that validates the given request source against a
 * Joi schema. On success the parsed/coerced value replaces the original source
 * (defaults applied, unknown keys stripped). On failure it forwards a 422
 * AppError carrying all field errors.
 */
export const validate =
  (schema: Schema, source: ValidationSource = 'body'): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const data = source === 'body' ? req.body : req.query;

    const { error, value } = schema.validate(data, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      next(new AppError('Validation failed', 422, true, errors));
      return;
    }

    if (source === 'body') {
      req.body = value;
    } else {
      // Express 4 allows reassigning req.query; the schema has applied defaults.
      req.query = value;
    }

    next();
  };
