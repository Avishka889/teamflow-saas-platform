import { Request, Response, NextFunction } from 'express';

/**
 * Custom application error class for defining operational HTTP errors.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global Express Error Handling Middleware.
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  let error = { ...err };
  error.message = err.message;

  // Log error console for debugging in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    console.error('Error Intercepted:', err);
  }

  // Mongoose Bad ObjectId (Cast Error)
  if (err.name === 'CastError') {
    const message = `Resource not found with invalid ID format: ${err.value}`;
    error = new AppError(message, 404);
  }

  // Mongoose Duplicate Key Error (code 11000)
  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyValue).join(', ');
    const message = `An account or record already exists with that ${duplicateFields}.`;
    error = new AppError(message, 409); // 409 Conflict
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((val: any) => val.message)
      .join(', ');
    error = new AppError(message, 400); // 400 Bad Request
  }

  // JSON Web Token Errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'The provided token is invalid. Access denied.';
    error = new AppError(message, 401);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Your login session has expired. Please log in again.';
    error = new AppError(message, 401);
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'An unexpected error occurred on the server.';

  res.status(statusCode).json({
    status: 'error',
    message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};
