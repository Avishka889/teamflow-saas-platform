import { Response, NextFunction } from 'express';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';
import { AppError } from '../middleware/error.js';
import { WorkspaceRequest } from '../middleware/workspaceAuth.js';
import { ProjectRequest, TaskRequest } from '../middleware/projectAuth.js';

const asyncHandler = (fn: Function) => (req: any, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * @desc    Create a new task in a project
 * @route   POST /api/projects/:projectId/tasks
 * @access  Private (Workspace Member Only)
 */
export const createTask = asyncHandler(
  async (req: ProjectRequest, res: Response, next: NextFunction) => {
    const { title, description, assignedTo, status, priority, dueDate } = req.body;
    const project = req.project!;

    if (!title) {
      return next(new AppError('Please provide a task title.', 400));
    }

    // Verify workspace membership of assignee (if assigned)
    if (assignedTo) {
      const workspace = await Workspace.findById(project.workspace);
      if (!workspace) {
        return next(new AppError('Parent workspace not found.', 404));
      }

      const isOwner = workspace.owner.toString() === assignedTo;
      const isMember = workspace.members.some(
        (m) => m.user.toString() === assignedTo
      );

      if (!isOwner && !isMember) {
        return next(new AppError('Task assignee must be a member of this workspace.', 400));
      }
    }

    const task = await Task.create({
      title,
      description,
      project: project._id,
      workspace: project.workspace,
      assignedTo,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate,
      owner: req.user!._id,
    });

    res.status(201).json({
      status: 'success',
      task,
    });
  }
);

/**
 * @desc    Get all tasks in a project
 * @route   GET /api/projects/:projectId/tasks
 * @access  Private (Workspace Member Only)
 */
export const getProjectTasks = asyncHandler(
  async (req: ProjectRequest, res: Response, next: NextFunction) => {
    const tasks = await Task.find({ project: req.project!._id })
      .populate('assignedTo', 'name email avatar')
      .populate('owner', 'name email avatar')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: tasks.length,
      tasks,
    });
  }
);

/**
 * @desc    Get all tasks in a workspace (for dashboard metrics)
 * @route   GET /api/workspaces/:workspaceId/tasks
 * @access  Private (Workspace Member Only)
 */
export const getWorkspaceTasks = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const tasks = await Task.find({ workspace: req.workspace!._id })
      .populate('assignedTo', 'name email avatar')
      .populate('project', 'name')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: tasks.length,
      tasks,
    });
  }
);

/**
 * @desc    Get details of a specific task
 * @route   GET /api/tasks/:taskId
 * @access  Private (Workspace Member Only)
 */
export const getTaskById = asyncHandler(
  async (req: TaskRequest, res: Response, next: NextFunction) => {
    const task = req.task!;

    await task.populate('assignedTo', 'name email avatar');
    await task.populate('project', 'name');
    await task.populate('owner', 'name email avatar');

    res.status(200).json({
      status: 'success',
      task,
    });
  }
);

/**
 * @desc    Update task details (status, priority, assignee, title, description)
 * @route   PUT /api/tasks/:taskId
 * @access  Private (Workspace Member Only)
 */
export const updateTask = asyncHandler(
  async (req: TaskRequest, res: Response, next: NextFunction) => {
    const { title, description, assignedTo, status, priority, dueDate } = req.body;
    const task = req.task!;

    // Validate assignee if modified
    if (assignedTo !== undefined && assignedTo !== null) {
      const workspace = await Workspace.findById(task.workspace);
      if (!workspace) {
        return next(new AppError('Associated workspace not found.', 404));
      }

      const isOwner = workspace.owner.toString() === assignedTo;
      const isMember = workspace.members.some(
        (m) => m.user.toString() === assignedTo
      );

      if (!isOwner && !isMember) {
        return next(new AppError('Task assignee must be a member of this workspace.', 400));
      }
      
      task.assignedTo = assignedTo;
    } else if (assignedTo === null) {
      task.assignedTo = undefined; // Unassign task
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;

    await task.save();

    await task.populate('assignedTo', 'name email avatar');
    await task.populate('project', 'name');

    res.status(200).json({
      status: 'success',
      task,
    });
  }
);

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:taskId
 * @access  Private (Workspace Member Only)
 */
export const deleteTask = asyncHandler(
  async (req: TaskRequest, res: Response, next: NextFunction) => {
    const task = req.task!;

    await task.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'Task deleted successfully.',
    });
  }
);
