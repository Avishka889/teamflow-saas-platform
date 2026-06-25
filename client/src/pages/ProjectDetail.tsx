import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout, Plus, CheckCircle2, Circle, Clock, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import './ProjectDetail.css';

interface Task {
  _id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

interface Project {
  _id: string;
  name: string;
  description?: string;
}

const STATUS_COLUMNS = [
  { id: 'todo', label: 'To Do', icon: Circle, color: '#9ca3af' },
  { id: 'in-progress', label: 'In Progress', icon: Clock, color: '#3b82f6' },
  { id: 'review', label: 'Review', icon: Layout, color: '#f59e0b' },
  { id: 'done', label: 'Done', icon: CheckCircle2, color: '#10b981' }
];

const ProjectDetail: React.FC = () => {
  const { workspaceId, projectId } = useParams<{ workspaceId: string, projectId: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low'|'medium'|'high'>('medium');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchProjectAndTasks();
  }, [projectId]);

  const fetchProjectAndTasks = async () => {
    try {
      setLoading(true);
      const [projRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/projects/${projectId}/tasks`)
      ]);
      setProject(projRes.data.project);
      setTasks(tasksRes.data.tasks);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      setCreating(true);
      const res = await api.post(`/projects/${projectId}/tasks`, {
        title: newTaskTitle,
        description: newTaskDesc,
        priority: newTaskPriority,
        status: 'todo'
      });
      setTasks([...tasks, res.data.task]);
      setIsModalOpen(false);
      setNewTaskTitle('');
      setNewTaskDesc('');
      setNewTaskPriority('medium');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create task');
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    // Optimistic update
    const prevTasks = [...tasks];
    setTasks(tasks.map(t => t._id === taskId ? { ...t, status: newStatus as any } : t));

    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
    } catch (err: any) {
      // Revert on error
      setTasks(prevTasks);
      alert(err.response?.data?.message || 'Failed to update task status');
    }
  };

  if (loading) return <LoadingSpinner fullPage={false} text="Loading project…" />;
  if (error) return <div className="error-message">{error}</div>;
  if (!project) return <div className="error-message">Project not found</div>;

  return (
    <div className="project-detail-container animate-fade-in">
      <div className="breadcrumb">
        <Link to={`/workspaces/${workspaceId}`} className="back-link">
          <ArrowLeft size={16} /> Back to Workspace
        </Link>
      </div>

      <div className="project-header">
        <div>
          <h1 className="project-title">{project.name}</h1>
          {project.description && (
            <p className="project-desc">{project.description}</p>
          )}
        </div>
        <Button onClick={() => setIsModalOpen(true)} icon={<Plus size={18} />}>
          New Task
        </Button>
      </div>

      <div className="kanban-board">
        {STATUS_COLUMNS.map(column => (
          <div key={column.id} className="kanban-column">
            <div className="column-header">
              <div className="column-title-group">
                <column.icon size={16} color={column.color} />
                <h3 className="column-title">{column.label}</h3>
              </div>
              <span className="task-count">
                {tasks.filter(t => t.status === column.id).length}
              </span>
            </div>

            <div className="task-list">
              {tasks.filter(t => t.status === column.id).map(task => (
                <div key={task._id} className="task-card">
                  <div className="task-card-header">
                    <span className={`priority-badge priority-${task.priority}`}>
                      {task.priority}
                    </span>
                    <select 
                      className="status-select" 
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    >
                      {STATUS_COLUMNS.map(col => (
                        <option key={col.id} value={col.id}>{col.label}</option>
                      ))}
                    </select>
                  </div>
                  <h4 className="task-title">{task.title}</h4>
                  {task.description && (
                    <p className="task-desc">{task.description}</p>
                  )}
                </div>
              ))}
              
              {tasks.filter(t => t.status === column.id).length === 0 && (
                <div className="empty-column-placeholder">
                  No tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Create New Task"
      >
        <form onSubmit={handleCreateTask} className="create-form">
          <Input
            label="Task Title"
            placeholder="e.g. Design Landing Page"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            required
          />
          <div className="form-group">
            <label className="input-label">Description (Optional)</label>
            <textarea
              className="input-field"
              placeholder="Add more details about this task..."
              value={newTaskDesc}
              onChange={(e) => setNewTaskDesc(e.target.value)}
              rows={3}
            />
          </div>
          <div className="form-group">
            <label className="input-label">Priority</label>
            <select 
              className="input-field"
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value as any)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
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
              Create Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectDetail;
