import { useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  FolderOpen,
  Briefcase,
  Plus,
  Users,
  Calendar,
  ClipboardList,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import './DashboardPage.css';

interface Workspace {
  _id: string;
  name: string;
  description?: string;
  members?: string[];
  createdAt?: string;
}

export default function DashboardPage() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  /* ---------- Fetch workspaces ---------- */
  const fetchWorkspaces = useCallback(async () => {
    try {
      const res = await api.get('/workspaces');
      const data = res.data?.workspaces ?? res.data?.data?.workspaces ?? res.data?.data ?? res.data ?? [];
      setWorkspaces(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch workspaces', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  /* ---------- Animated counter ---------- */
  const AnimatedNumber = ({ target }: { target: number }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
      if (target === 0) { setCount(0); return; }
      const duration = 600; // ms
      const steps = 30;
      const increment = target / steps;
      let current = 0;
      const interval = setInterval(() => {
        current += increment;
        if (current >= target) {
          setCount(target);
          clearInterval(interval);
        } else {
          setCount(Math.floor(current));
        }
      }, duration / steps);
      return () => clearInterval(interval);
    }, [target]);

    return <>{count}</>;
  };

  /* ---------- Format date ---------- */
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  /* ---------- Stats ---------- */
  const stats = [
    {
      icon: <FolderKanban />,
      value: workspaces.length,
      label: 'Total Workspaces',
      color: 'violet' as const,
      isCount: true,
    },
    {
      icon: <Briefcase />,
      value: null,
      label: 'Total Projects',
      color: 'cyan' as const,
      isCount: false,
    },
    {
      icon: <ClipboardList />,
      value: null,
      label: 'Total Tasks',
      color: 'rose' as const,
      isCount: false,
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="dash-page-header">
        <h1>Welcome back, {user?.name?.split(' ')[0] ?? 'User'} 👋</h1>
        <p>Here's what's happening across your workspaces today.</p>
      </div>

      {/* Stats Row */}
      <div className="dash-stats-row">
        {stats.map((s) => (
          <div className={`dash-stat-card ${s.color}-hover`} key={s.label}>
            <div className={`dash-stat-icon ${s.color}`}>{s.icon}</div>
            <div className="dash-stat-number">
              {s.isCount ? (
                loading ? '…' : <AnimatedNumber target={s.value ?? 0} />
              ) : (
                '—'
              )}
            </div>
            <div className="dash-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Workspaces */}
      <div className="dash-section-header">
        <h2>Recent Workspaces</h2>
        <button className="dash-create-btn" onClick={() => setModalOpen(true)}>
          <Plus /> New Workspace
        </button>
      </div>

      {loading ? (
        <div className="dash-ws-grid">
          {[1, 2, 3].map((i) => (
            <div className="dash-ws-skeleton" key={i} />
          ))}
        </div>
      ) : workspaces.length === 0 ? (
        <div className="dash-onboarding-container">
          <div className="dash-empty animate-fadeIn">
            <div className="dash-empty-icon">
              <FolderOpen />
            </div>
            <h3>Welcome to TeamFlow! 🚀</h3>
            <p>
              Your cosmic team-collaboration launchpad is ready. Create your first workspace to begin organizing projects and tasks.
            </p>
            <button
              className="dash-create-btn"
              onClick={() => setModalOpen(true)}
              style={{ fontSize: '1.05rem', padding: '0.8rem 1.6rem' }}
            >
              <Plus /> Create Your First Workspace
            </button>
          </div>

          <div className="onboarding-guide animate-slideUp">
            <h3 className="onboarding-guide-title">How TeamFlow works in 3 simple steps</h3>
            <div className="onboarding-steps">
              <div className="onboarding-step-card">
                <div className="step-number">1</div>
                <h4>Workspaces</h4>
                <p>Create a workspace for your team or organization. Think of it as a virtual office where all projects and settings live.</p>
              </div>
              <div className="onboarding-step-card">
                <div className="step-number">2</div>
                <h4>Projects</h4>
                <p>Add projects within your workspace (e.g., "Mobile App Development", "Marketing Campaign") to group similar tasks.</p>
              </div>
              <div className="onboarding-step-card">
                <div className="step-number">3</div>
                <h4>Tasks & Columns</h4>
                <p>Create tasks, assign priorities, and move them through "To Do", "In Progress", "Review", and "Done" columns.</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="dash-ws-grid">
          {workspaces.map((ws) => (
            <div
              key={ws._id}
              className="dash-ws-card"
              onClick={() => navigate(`/workspaces/${ws._id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigate(`/workspaces/${ws._id}`);
              }}
            >
              <div className="dash-ws-card-icon">
                <FolderKanban />
              </div>
              <p className="dash-ws-card-name">{ws.name}</p>
              {ws.description && (
                <p className="dash-ws-card-desc">{ws.description}</p>
              )}
              <div className="dash-ws-card-meta">
                <span>
                  <Users /> {ws.members?.length ?? 1} member
                  {(ws.members?.length ?? 1) !== 1 ? 's' : ''}
                </span>
                {ws.createdAt && (
                  <span>
                    <Calendar /> {formatDate(ws.createdAt)}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Workspace Modal */}
      {modalOpen && (
        <CreateWorkspaceModal
          onClose={() => setModalOpen(false)}
          onCreated={() => {
            setModalOpen(false);
            fetchWorkspaces();
          }}
        />
      )}
    </div>
  );
}

/* ============================================
   Create Workspace Modal
   ============================================ */
interface ModalProps {
  onClose: () => void;
  onCreated: () => void;
}

function CreateWorkspaceModal({ onClose, onCreated }: ModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      await api.post('/workspaces', { name: name.trim(), description: description.trim() });
      onCreated();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? 'Failed to create workspace';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dash-modal-overlay" onClick={onClose}>
      <form
        className="dash-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2>Create Workspace</h2>

        <div className="dash-modal-field">
          <label htmlFor="ws-name">Name</label>
          <input
            id="ws-name"
            type="text"
            placeholder="e.g. Marketing Team"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            required
          />
        </div>

        <div className="dash-modal-field">
          <label htmlFor="ws-desc">Description (optional)</label>
          <textarea
            id="ws-desc"
            placeholder="What is this workspace about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {error && <div className="dash-modal-error">{error}</div>}

        <div className="dash-modal-actions">
          <button
            type="button"
            className="dash-modal-cancel"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="dash-modal-submit"
            disabled={submitting || !name.trim()}
          >
            {submitting ? 'Creating…' : 'Create Workspace'}
          </button>
        </div>
      </form>
    </div>
  );
}
