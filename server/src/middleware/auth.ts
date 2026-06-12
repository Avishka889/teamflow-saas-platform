import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUserDocument } from '../models/User.js';

export interface ProtectRequest extends Request {
  user?: IUserDocument;
}

interface DecodedToken {
  id: string;
  iat: number;
  exp: number;
}

/**
 * Protect routes by requiring a valid JWT bearer token.
 */
export const protect = async (
  req: ProtectRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  let token: string | undefined;

  // Check headers for token
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401).json({ message: 'Access denied. No authentication token provided.' });
    return;
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not defined in environment variables.');
    }

    // Verify token
    const decoded = jwt.verify(token, secret) as DecodedToken;

    // Find user and attach to request
    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401).json({ message: 'User associated with this token no longer exists.' });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Session expired or token is invalid. Please log in again.' });
  }
};

/**
 * Authorize route access based on user role.
 */
export const authorize = (...roles: Array<'admin' | 'member' | 'owner'>) => {
  return (req: ProtectRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required.' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        message: `Forbidden. Role '${req.user.role}' is not authorized to access this resource.`,
      });
      return;
    }

    next();
  };
};
