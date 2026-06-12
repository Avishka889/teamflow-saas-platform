import { Router } from 'express';
import {
  createProject,
  getWorkspaceProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';
import { requireProjectMember } from '../middleware/projectAuth.js';
import { requireWorkspaceMember } from '../middleware/workspaceAuth.js';

// mergeParams allows this router to capture parameters defined in parent routes (like :workspaceId)
const router = Router({ mergeParams: true });

// Require authentication for all project routes
router.use(protect);

// Nested routes: mounted under /api/workspaces/:workspaceId/projects
router.post('/', requireWorkspaceMember, createProject);
router.get('/', requireWorkspaceMember, getWorkspaceProjects);

// Standalone routes: mounted under /api/projects/:projectId
router.get('/:projectId', requireProjectMember, getProjectById);
router.put('/:projectId', requireProjectMember, updateProject);
router.delete('/:projectId', requireProjectMember, deleteProject);

export default router;
