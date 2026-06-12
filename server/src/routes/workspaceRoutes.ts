import { Router } from 'express';
import {
  createWorkspace,
  getMyWorkspaces,
  getWorkspaceById,
  updateWorkspace,
  deleteWorkspace,
  addWorkspaceMember,
  removeWorkspaceMember,
} from '../controllers/workspaceController.js';
import { protect } from '../middleware/auth.js';
import {
  requireWorkspaceMember,
  requireWorkspaceRole,
} from '../middleware/workspaceAuth.js';

const router = Router();

// Protect all workspace routes (requires standard authenticated login session)
router.use(protect);

// Collection endpoints
router.post('/', createWorkspace);
router.get('/', getMyWorkspaces);

// Document specific endpoints
router.get('/:workspaceId', requireWorkspaceMember, getWorkspaceById);

router.put(
  '/:workspaceId',
  requireWorkspaceMember,
  requireWorkspaceRole('owner', 'admin'),
  updateWorkspace
);

router.delete(
  '/:workspaceId',
  requireWorkspaceMember,
  requireWorkspaceRole('owner'),
  deleteWorkspace
);

// Member administration
router.post(
  '/:workspaceId/members',
  requireWorkspaceMember,
  requireWorkspaceRole('owner', 'admin'),
  addWorkspaceMember
);

router.delete(
  '/:workspaceId/members/:userId',
  requireWorkspaceMember,
  requireWorkspaceRole('owner', 'admin'),
  removeWorkspaceMember
);

export default router;
