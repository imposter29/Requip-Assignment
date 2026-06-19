import { Response } from 'express';
import { PaginationMeta } from '../types/user.types';

/**
 * Standard success response envelope.
 */
export interface SuccessEnvelope<T> {
  success: true;
  message: string;
  data: T;
}

/**
 * Standard error response envelope.
 */
export interface ErrorEnvelope {
  success: false;
  message: string;
  errors?: unknown[];
}

/**
 * Send a standardized success response.
 */
export const sendSuccess = <T>(
  res: Response,
  message: string,
  data: T,
  statusCode = 200
): Response<SuccessEnvelope<T>> => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send a standardized error response.
 */
export const sendError = (
  res: Response,
  message: string,
  statusCode = 500,
  errors?: unknown[]
): Response<ErrorEnvelope> => {
  const body: ErrorEnvelope = { success: false, message };
  if (errors && errors.length > 0) {
    body.errors = errors;
  }
  return res.status(statusCode).json(body);
};

/**
 * Build pagination metadata from page/limit/total counts.
 */
export const buildPagination = (
  page: number,
  limit: number,
  total: number
): PaginationMeta => {
  const totalPages = limit > 0 ? Math.ceil(total / limit) : 0;
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};
