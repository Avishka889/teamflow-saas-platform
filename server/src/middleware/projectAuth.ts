import { Response, NextFunction } from 'express';
import { Project, IProjectDocument } from '../models/Project.js';
import { Task, ITaskDocument } from '../models/Task.js';
import { Workspace } from '../models/Workspace.js';
import { ProtectRequest } from './auth.js';
import { AppError } from './error.js';

export interface ProjectRequest extends ProtectRequest {
  project?: IProjectDocument;
  workspaceMemberRole?: 'owner' | 'admin' | 'member';
}

export interface TaskRequest extends ProtectRequest {
  task?: ITaskDocument;
  workspaceMemberRole?: 'owner' | 'admin' | 'member';
}

/**
 * Middleware to authorize actions targeting a Project.
 * Verifies that the user belongs to the project's parent workspace.
 */
export const requireProjectMember = async (
  req: ProjectRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { projectId } = req.params;

  if (!projectId) {
    return next(new AppError('Project ID is required.', 400));
  }

  try {
    const project = await Project.findById(projectId);
    if (!project) {
      return next(new AppError('Project not found.', 404));
    }

    // Resolve workspace membership
    const workspace = await Workspace.findById(project.workspace);
    if (!workspace) {
      return next(new AppError('The workspace associated with this project was not found.', 404));
    }

    const userId = req.user?._id.toString();
    if (!userId) {
      return next(new AppError('Authentication context missing.', 401));
    }

    const isOwner = workspace.owner.toString() === userId;
    const memberRecord = workspace.members.find((m) => m.user.toString() === userId);

    if (!isOwner && !memberRecord) {
      return next(new AppError('Access denied. You do not belong to this project\'s workspace.', 403));
    }

    let role: 'owner' | 'admin' | 'member' = 'member';
    if (isOwner) {
      role = 'owner';
    } else if (memberRecord) {
      role = memberRecord.role;
    }

    // Attach contexts
    req.project = project;
    req.workspaceMemberRole = role;

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to authorize actions targeting a Task.
 * Verifies that the user belongs to the task's parent workspace.
 */
export const requireTaskMember = async (
  req: TaskRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { taskId } = req.params;

  if (!taskId) {
    return next(new AppError('Task ID is required.', 400));
  }

  try {
    const task = await Task.findById(taskId);
    if (!task) {
      return next(new AppError('Task not found.', 404));
    }

    // Resolve workspace membership
    const workspace = await Workspace.findById(task.workspace);
    if (!workspace) {
      return next(new AppError('The workspace associated with this task was not found.', 404));
    }

    const userId = req.user?._id.toString();
    if (!userId) {
      return next(new AppError('Authentication context missing.', 401));
    }

    const isOwner = workspace.owner.toString() === userId;
    const memberRecord = workspace.members.find((m) => m.user.toString() === userId);

    if (!isOwner && !memberRecord) {
      return next(new AppError('Access denied. You do not belong to this task\'s workspace.', 403));
    }

    let role: 'owner' | 'admin' | 'member' = 'member';
    if (isOwner) {
      role = 'owner';
    } else if (memberRecord) {
      role = memberRecord.role;
    }

    // Attach contexts
    req.task = task;
    req.workspaceMemberRole = role;

    next();
  } catch (error) {
    next(error);
  }
};
