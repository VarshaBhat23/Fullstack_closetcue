import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Shirt, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import GoogleContinueButton from '../components/GoogleContinueButton';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Register({ showToast }) {
  const { isAuthenticated, authLoading, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (authLoading) {
    return (
      <div className="auth-loading-page">
        <LoadingSpinner label="Checking your session..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!name.trim()) {
      nextErrors.name = 'Please enter your full name';
    }
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address';
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Please choose a password';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      showToast('Account created! Welcome to ClosetCue.', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Could not create account'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setServerError('');
    setSubmitting(true);
    try {
      await loginWithGoogle(credential);
      showToast('Signed up with Google!', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Google sign-up failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <aside className="auth-showcase">
          <div className="auth-brand-row">
            <div className="brand-mark">
              <Shirt size={20} />
            </div>
            <div>
              <div className="brand-title">ClosetCue</div>
              <div className="brand-subtitle">Smart Digital Wardrobe</div>
            </div>
          </div>

          <div className="auth-showcase-body">
            <div className="welcome-eyebrow">
              <Sparkles size={14} />
              <span>Create Your Closet</span>
            </div>
            <h1>Organize every piece you love.</h1>
            <p>
              Build your personal digital wardrobe in minutes, save favorite
              outfit combinations, and view live closet insights anywhere.
            </p>
          </div>

          <div className="auth-feature-pills">
            <span>Free &amp; Simple</span>
            <span>Photo Uploads</span>
            <span>Outfit Planner</span>
          </div>
        </aside>

        <section className="auth-card">
          <div className="auth-card-header">
            <h2>Create Account</h2>
            <p>Start organizing your wardrobe with ClosetCue.</p>
          </div>

          {serverError && (
            <div className="alert-box error" style={{ marginBottom: 16 }}>
              <span>{serverError}</span>
            </div>
          )}

          <GoogleContinueButton
            onGoogleCredential={handleGoogleSuccess}
            onError={(msg) => setServerError(msg)}
            disabled={submitting}
          />

          <div className="auth-divider">
            <span>or register with email</span>
          </div>

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="register-name">Full Name</label>
              <input
                id="register-name"
                type="text"
                className="input-control"
                placeholder="e.g., Varsha Bhat"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: '' }));
                }}
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="register-email">Email Address</label>
              <input
                id="register-email"
                type="email"
                className="input-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: '' }));
                }}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="register-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-control"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <span className="field-error">{errors.password}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="register-confirm-password">Confirm Password</label>
              <input
                id="register-confirm-password"
                type={showPassword ? 'text' : 'password'}
                className="input-control"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                }}
              />
              {errors.confirmPassword && (
                <span className="field-error">{errors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-accent"
              disabled={submitting}
              style={{ width: '100%', marginTop: 4 }}
            >
              <UserPlus size={16} />
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account?{' '}
            <Link to="/login" className="auth-switch-link">
              Log in here
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
