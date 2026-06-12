import jwt from 'jsonwebtoken';

/**
 * Generates a JSON Web Token for the given user ID.
 * @param userId - The user's MongoDB ObjectId string
 * @returns The signed JWT string
 */
export const generateToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any,
  });
};
