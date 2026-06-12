import { Response, NextFunction } from 'express';
import { Workspace, IWorkspaceDocument } from '../models/Workspace.js';
import { ProtectRequest } from './auth.js';
import { AppError } from './error.js';

export interface WorkspaceRequest extends ProtectRequest {
  workspace?: IWorkspaceDocument;
  workspaceMemberRole?: 'owner' | 'admin' | 'member';
}

/**
 * Middleware to verify that the logged-in user is a member of the workspace.
 * Mounts req.workspace and req.workspaceMemberRole to the request object.
 */
export const requireWorkspaceMember = async (
  req: WorkspaceRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { workspaceId } = req.params;

  if (!workspaceId) {
    return next(new AppError('Workspace ID is required.', 400));
  }

  try {
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) {
      return next(new AppError('Workspace not found.', 404));
    }

    const userId = req.user?._id.toString();
    if (!userId) {
      return next(new AppError('Authentication context missing.', 401));
    }

    // Check if user is the workspace owner
    const isOwner = workspace.owner.toString() === userId;

    // Check if user is in the members list
    const memberRecord = workspace.members.find(
      (m) => m.user.toString() === userId
    );

    if (!isOwner && !memberRecord) {
      return next(new AppError('Access denied. You are not a member of this workspace.', 403));
    }

    // Determine user's role in this specific workspace
    let role: 'owner' | 'admin' | 'member' = 'member';
    if (isOwner) {
      role = 'owner';
    } else if (memberRecord) {
      role = memberRecord.role;
    }

    // Attach details to request
    req.workspace = workspace;
    req.workspaceMemberRole = role;

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to restrict workspace routes to specific workspace roles (e.g., owner, admin).
 */
export const requireWorkspaceRole = (...allowedRoles: Array<'owner' | 'admin' | 'member'>) => {
  return (req: WorkspaceRequest, res: Response, next: NextFunction): void => {
    if (!req.workspaceMemberRole) {
      return next(new AppError('Workspace authentication context missing.', 403));
    }

    if (!allowedRoles.includes(req.workspaceMemberRole)) {
      return next(
        new AppError(
          `Forbidden. Access requires one of these roles: [${allowedRoles.join(', ')}]. Your current role is '${req.workspaceMemberRole}'.`,
          403
        )
      );
    }

    next();
  };
};
