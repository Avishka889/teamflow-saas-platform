import { Response, NextFunction } from 'express';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { AppError } from '../middleware/error.js';
import { WorkspaceRequest } from '../middleware/workspaceAuth.js';
import { ProjectRequest } from '../middleware/projectAuth.js';

const asyncHandler = (fn: Function) => (req: any, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * @desc    Create a new project in a workspace
 * @route   POST /api/workspaces/:workspaceId/projects
 * @access  Private (Admin or Owner of Workspace)
 */
export const createProject = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const { name, description } = req.body;
    const workspaceId = req.workspace!._id;

    if (!name) {
      return next(new AppError('Please provide a project name.', 400));
    }

    // Restrict project creation to owner and admins of the workspace
    if (req.workspaceMemberRole === 'member') {
      return next(new AppError('Only workspace owners and admins can create projects.', 403));
    }

    const project = await Project.create({
      name,
      description,
      workspace: workspaceId,
      owner: req.user!._id,
    });

    res.status(201).json({
      status: 'success',
      project,
    });
  }
);

/**
 * @desc    Get all projects in a workspace
 * @route   GET /api/workspaces/:workspaceId/projects
 * @access  Private (Workspace Member Only)
 */
export const getWorkspaceProjects = asyncHandler(
  async (req: WorkspaceRequest, res: Response, next: NextFunction) => {
    const workspaceId = req.workspace!._id;

    const projects = await Project.find({ workspace: workspaceId })
      .populate('owner', 'name email avatar')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: projects.length,
      projects,
    });
  }
);

/**
 * @desc    Get details of a specific project
 * @route   GET /api/projects/:projectId
 * @access  Private (Workspace Member Only)
 */
export const getProjectById = asyncHandler(
  async (req: ProjectRequest, res: Response, next: NextFunction) => {
    const project = req.project!;

    await project.populate('owner', 'name email avatar');
    await project.populate('workspace', 'name owner');

    res.status(200).json({
      status: 'success',
      project,
    });
  }
);

/**
 * @desc    Update project details
 * @route   PUT /api/projects/:projectId
 * @access  Private (Workspace Owner or Admin Only)
 */
export const updateProject = asyncHandler(
  async (req: ProjectRequest, res: Response, next: NextFunction) => {
    const { name, description } = req.body;
    const project = req.project!;

    // Restrict edits to workspace owners and admins
    if (req.workspaceMemberRole === 'member') {
      return next(new AppError('Forbidden. Workspace permissions required to update project details.', 403));
    }

    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;

    await project.save();

    res.status(200).json({
      status: 'success',
      project,
    });
  }
);

/**
 * @desc    Delete a project & cascade delete all its tasks
 * @route   DELETE /api/projects/:projectId
 * @access  Private (Workspace Owner or Admin Only)
 */
export const deleteProject = asyncHandler(
  async (req: ProjectRequest, res: Response, next: NextFunction) => {
    const project = req.project!;

    // Restrict deletion to workspace owners and admins
    if (req.workspaceMemberRole === 'member') {
      return next(new AppError('Forbidden. Workspace permissions required to delete projects.', 403));
    }

    // Cascading delete: delete all tasks associated with this project
    await Task.deleteMany({ project: project._id });

    // Delete project
    await project.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'Project and all its associated tasks have been successfully deleted.',
    });
  }
);
