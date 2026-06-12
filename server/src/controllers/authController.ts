import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { AppError } from '../middleware/error.js';
import { ProtectRequest } from '../middleware/auth.js';

// Custom wrapper to catch async errors and forward to the global error middleware
const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, email, password } = req.body;

    // Basic request body checks
    if (!name || !email || !password) {
      return next(new AppError('Please provide a name, email, and password.', 400));
    }

    // Check if the user already exists in DB
    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new AppError('An account is already registered with this email.', 409));
    }

    // Create the user (pre-save hook will hash password automatically)
    const user = await User.create({
      name,
      email,
      password,
    });

    const token = generateToken(user._id.toString());

    res.status(201).json({
      status: 'success',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  }
);

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please enter both email and password.', 400));
    }

    // Find user and explicitly select password since it has select: false
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError('Invalid email or password credentials.', 401));
    }

    const token = generateToken(user._id.toString());

    res.status(200).json({
      status: 'success',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    });
  }
);

/**
 * @desc    Get current user profile details
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getUserProfile = asyncHandler(
  async (req: ProtectRequest, res: Response, next: NextFunction) => {
    // req.user has already been populated by 'protect' middleware
    if (!req.user) {
      return next(new AppError('No authenticated user session found.', 401));
    }

    res.status(200).json({
      status: 'success',
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        avatar: req.user.avatar,
        createdAt: req.user.createdAt,
      },
    });
  }
);
