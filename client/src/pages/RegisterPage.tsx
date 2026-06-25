import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import Button from '../components/Button';
import Logo from '../components/Logo';
import spaceBg from '../assets/space-bg.png';
import './LoginPage.css'; // Reusing the same stunning Auth CSS

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/auth/register', { name, email, password });
      const { token, user } = res.data;
      login(token, user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Registration failed');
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
          {/* Left Panel: Branding / Info */}
          <div className="auth-panel-left">
            <Logo size={42} animated />
            <div className="auth-hero-text">
              <h1 className="auth-title">START BUILDING<br/>TOGETHER</h1>
              <p className="auth-subtitle">
                Join thousands of teams who use TeamFlow to ship products faster and stay in the flow.
              </p>
            </div>
            <div className="auth-feature-list">
              <div className="auth-feature">✨ Set up your workspace in seconds</div>
              <div className="auth-feature">🚀 Invite unlimited members</div>
              <div className="auth-feature">🌌 Always free for small teams</div>
            </div>
          </div>

          {/* Right Panel: Form */}
          <div className="auth-panel-right">
            <div className="auth-form-container">
              <h2 className="login-heading">Create Account</h2>
              <p className="login-subheading">Fill in your details to get started</p>

              <form onSubmit={handleSubmit} className="login-form">
                
                {/* Full Name */}
                <div className="input-group">
                  <User className="input-icon" size={20} />
                  <input
                    type="text"
                    placeholder="Full Name"
                    className="input-field pill-input has-icon"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                {/* Email */}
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

                {/* Password */}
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

                {/* Confirm Password */}
                <div className="input-group">
                  <Lock className="input-icon" size={20} />
                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder="Confirm Password"
                    className="input-field pill-input has-icon"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button 
                    type="button" 
                    className="password-toggle-btn"
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {error && <div className="error-message glow-error">{error}</div>}

                <Button type="submit" fullWidth loading={loading} className="sign-in-btn">
                  Create Account <ArrowRight size={18} />
                </Button>
              </form>

              <div className="auth-footer-text">
                <p>
                  Already have an account? <Link to="/login" className="auth-accent-link">Sign in</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
