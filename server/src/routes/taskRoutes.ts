import { Router } from 'express';
import {
  createTask,
  getProjectTasks,
  getWorkspaceTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { requireProjectMember, requireTaskMember } from '../middleware/projectAuth.js';
import { requireWorkspaceMember } from '../middleware/workspaceAuth.js';

const router = Router({ mergeParams: true });

// Require authentication for all task routes
router.use(protect);

// Dynamic Collection Endpoint: Handles nested calls
// 1. GET /api/projects/:projectId/tasks -> Lists project tasks (requires project member check)
// 2. GET /api/workspaces/:workspaceId/tasks -> Lists workspace-wide tasks (requires workspace member check)
router.get('/', (req, res, next) => {
  const params = req.params as any;
  if (params.workspaceId) {
    return requireWorkspaceMember(req as any, res, () => getWorkspaceTasks(req as any, res, next));
  } else if (params.projectId) {
    return requireProjectMember(req as any, res, () => getProjectTasks(req as any, res, next));
  }
  next();
});

// Task creation (only allowed on project level)
router.post('/', requireProjectMember, createTask);

// Standalone Document Routes: mounted under /api/tasks/:taskId
router.get('/:taskId', requireTaskMember, getTaskById);
router.put('/:taskId', requireTaskMember, updateTask);
router.delete('/:taskId', requireTaskMember, deleteTask);

export default router;
