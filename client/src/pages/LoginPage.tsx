import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import Button from '../components/Button';
import Logo from '../components/Logo';
import spaceBg from '../assets/space-bg.png';
import './LoginPage.css';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/auth/login', { email, password });
      const { token, user } = res.data;
      login(token, user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container" style={{ backgroundImage: `url(${spaceBg})` }}>
      <div className="auth-overlay"></div>
      
      <div className="auth-content-wrapper">
        <div className="auth-header-mobile">
          <Logo size={36} animated />
        </div>

        <div className="auth-glass-panel animate-slideUp">
          <div className="auth-panel-left">
            <Logo size={42} animated />
            <div className="auth-hero-text">
              <h1 className="auth-title">ELEVATE YOUR<br/>WORKFLOW</h1>
              <p className="auth-subtitle">
                Join TeamFlow to organize projects, track tasks, and collaborate seamlessly across the galaxy.
              </p>
            </div>
            <div className="auth-feature-list">
              <div className="auth-feature">✨ Smart task management</div>
              <div className="auth-feature">🚀 Real-time collaboration</div>
              <div className="auth-feature">🌌 Infinite workspaces</div>
            </div>
          </div>

          <div className="auth-panel-right">
            <div className="auth-form-container">
              <h2 className="login-heading">Welcome Back</h2>
              <p className="login-subheading">Sign in to continue your journey</p>

              <form onSubmit={handleSubmit} className="login-form">
                <div className="input-group">
                  <Mail className="input-icon" size={20} />
                  <input
                    type="email"
                    placeholder="Work Email"
                    className="input-field pill-input has-icon"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <Lock className="input-icon" size={20} />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    className="input-field pill-input has-icon"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button 
                    type="button" 
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {error && <div className="error-message glow-error">{error}</div>}

                <div className="forgot-password-container">
                  <Link to="#" className="forgot-password-link">Forgot password?</Link>
                </div>

                <Button type="submit" fullWidth loading={loading} className="sign-in-btn">
                  Sign In <ArrowRight size={18} />
                </Button>
              </form>

              <div className="auth-footer-text">
                <p>
                  New to TeamFlow? <Link to="/register" className="auth-accent-link">Create an account</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
