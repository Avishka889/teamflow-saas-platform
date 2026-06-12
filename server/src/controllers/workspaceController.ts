import { Request, Response, NextFunction } from 'express';
import { Workspace } from '../models/Workspace.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/error.js';
import { WorkspaceRequest } from '../middleware/workspaceAuth.js';

const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * @desc    Create a new workspace
 * @route   POST /api/workspaces
 * @access  Private
 */
export const createWorkspace = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const { name, description } = req.body;

    if (!name) {
      return next(new AppError('Please enter a workspace name.', 400));
    }

    const workspace = await Workspace.create({
      name,
      description,
      owner: req.user?._id,
      members: [], // Owner is implicitly not duplicated in members
    });

    res.status(201).json({
      status: 'success',
      workspace,
    });
  }
);

/**
 * @desc    Get all workspaces the current user belongs to (as owner or member)
 * @route   GET /api/workspaces
 * @access  Private
 */
export const getMyWorkspaces = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const userId = req.user?._id;

    const workspaces = await Workspace.find({
      $or: [{ owner: userId }, { 'members.user': userId }],
    })
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: workspaces.length,
      workspaces,
    });
  }
);

/**
 * @desc    Get details of a specific workspace
 * @route   GET /api/workspaces/:workspaceId
 * @access  Private (Workspace Member Only)
 */
export const getWorkspaceById = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const workspace = req.workspace!;

    // Populate relations for detail view
    await workspace.populate('owner', 'name email avatar');
    await workspace.populate('members.user', 'name email avatar');

    res.status(200).json({
      status: 'success',
      workspace,
    });
  }
);

/**
 * @desc    Update workspace name or description
 * @route   PUT /api/workspaces/:workspaceId
 * @access  Private (Admin or Owner Only)
 */
export const updateWorkspace = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const { name, description } = req.body;
    const workspace = req.workspace!;

    if (name !== undefined) workspace.name = name;
    if (description !== undefined) workspace.description = description;

    await workspace.save();

    res.status(200).json({
      status: 'success',
      workspace,
    });
  }
);

/**
 * @desc    Delete a workspace
 * @route   DELETE /api/workspaces/:workspaceId
 * @access  Private (Owner Only)
 */
export const deleteWorkspace = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const workspace = req.workspace!;

    // MongoDB delete
    await workspace.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'Workspace deleted successfully.',
    });
  }
);

/**
 * @desc    Add a member to the workspace by email
 * @route   POST /api/workspaces/:workspaceId/members
 * @access  Private (Admin or Owner Only)
 */
export const addWorkspaceMember = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const { email, role } = req.body;
    const workspace = req.workspace!;

    if (!email) {
      return next(new AppError('Please provide the user email to add.', 400));
    }

    // Find the user to add
    const userToAdd = await User.findOne({ email });
    if (!userToAdd) {
      return next(new AppError('No user account found with that email address.', 404));
    }

    const userIdToAdd = userToAdd._id.toString();

    // Check if user is already the owner
    if (workspace.owner.toString() === userIdToAdd) {
      return next(new AppError('User is already the owner of this workspace.', 400));
    }

    // Check if user is already in members list
    const isMember = workspace.members.some(
      (m) => m.user.toString() === userIdToAdd
    );
    if (isMember) {
      return next(new AppError('User is already a member of this workspace.', 400));
    }

    // Add user to members array
    workspace.members.push({
      user: userToAdd._id,
      role: role === 'admin' ? 'admin' : 'member',
    });

    await workspace.save();

    await workspace.populate('owner', 'name email avatar');
    await workspace.populate('members.user', 'name email avatar');

    res.status(200).json({
      status: 'success',
      workspace,
    });
  }
);

/**
 * @desc    Remove a member from the workspace
 * @route   DELETE /api/workspaces/:workspaceId/members/:userId
 * @access  Private (Admin or Owner Only)
 */
export const removeWorkspaceMember = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const { userId } = req.params;
    const workspace = req.workspace!;

    if (!userId) {
      return next(new AppError('User ID is required.', 400));
    }

    // Check if trying to remove the owner
    if (workspace.owner.toString() === userId) {
      return next(new AppError('The workspace owner cannot be removed.', 400));
    }

    // Check if user is in members list
    const memberIndex = workspace.members.findIndex(
      (m) => m.user.toString() === userId
    );

    if (memberIndex === -1) {
      return next(new AppError('User is not a member of this workspace.', 404));
    }

    // Remove user from members list
    workspace.members.splice(memberIndex, 1);

    await workspace.save();

    await workspace.populate('owner', 'name email avatar');
    await workspace.populate('members.user', 'name email avatar');

    res.status(200).json({
      status: 'success',
      workspace,
    });
  }
);
