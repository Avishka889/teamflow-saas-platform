import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FolderKanban, Plus, Clock, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import './WorkspaceDetail.css';

interface Project {
  _id: string;
  name: string;
  description?: string;
  createdAt: string;
}

interface Workspace {
  _id: string;
  name: string;
  description?: string;
}

const WorkspaceDetail: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchWorkspaceAndProjects();
  }, [workspaceId]);

  const fetchWorkspaceAndProjects = async () => {
    try {
      setLoading(true);
      const [wsRes, projRes] = await Promise.all([
        api.get(`/workspaces/${workspaceId}`),
        api.get(`/workspaces/${workspaceId}/projects`)
      ]);
      setWorkspace(wsRes.data.workspace);
      setProjects(projRes.data.projects);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load workspace details');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    try {
      setCreating(true);
      const res = await api.post(`/workspaces/${workspaceId}/projects`, {
        name: newProjectName,
        description: newProjectDesc
      });
      setProjects([...projects, res.data.project]);
      setIsModalOpen(false);
      setNewProjectName('');
      setNewProjectDesc('');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <LoadingSpinner fullPage={false} text="Loading workspace…" />;
  if (error) return <div className="error-message">{error}</div>;
  if (!workspace) return <div className="error-message">Workspace not found</div>;

  return (
    <div className="workspace-detail-container animate-fade-in">
      <div className="workspace-header">
        <div className="workspace-title-group">
          <div className="workspace-icon-large">
            <FolderKanban size={32} />
          </div>
          <div>
            <h1 className="workspace-title">{workspace.name}</h1>
            {workspace.description && (
              <p className="workspace-desc">{workspace.description}</p>
            )}
          </div>
        </div>
        <Button onClick={() => setIsModalOpen(true)} icon={<Plus size={18} />}>
          New Project
        </Button>
      </div>

      <div className="projects-section">
        <h2 className="section-title">Projects</h2>
        
        {projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <FolderKanban size={48} />
            </div>
            <h3>No projects yet</h3>
            <p>Create your first project to start organizing tasks.</p>
            <Button variant="secondary" onClick={() => setIsModalOpen(true)}>
              Create Project
            </Button>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map((project) => (
              <Link 
                to={`/workspaces/${workspaceId}/projects/${project._id}`} 
                key={project._id} 
                className="project-card"
              >
                <div className="project-card-content">
                  <h3 className="project-name">{project.name}</h3>
                  <p className="project-desc">
                    {project.description || 'No description provided.'}
                  </p>
                  <div className="project-meta">
                    <span className="meta-item">
                      <Clock size={14} />
                      {new Date(project.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="project-card-footer">
                  <span>View Tasks</span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Project"
      >
        <form onSubmit={handleCreateProject} className="create-form">
          <Input
            label="Project Name"
            placeholder="e.g. Website Redesign"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            required
          />
          <div className="form-group">
            <label className="input-label">Description (Optional)</label>
            <textarea
              className="input-field"
              placeholder="What is this project about?"
              value={newProjectDesc}
              onChange={(e) => setNewProjectDesc(e.target.value)}
              rows={3}
            />
          </div>
          <div className="form-actions">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Create Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default WorkspaceDetail;
