import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Shirt, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import GoogleContinueButton from '../components/GoogleContinueButton';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Login({ showToast }) {
  const { isAuthenticated, authLoading, login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    return <Navigate to={redirectTo} replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Please enter your email address';
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Please enter your password';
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
      await login({ email: email.trim(), password });
      showToast('Welcome back to ClosetCue!', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Unable to sign in'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setServerError('');
    setSubmitting(true);
    try {
      await loginWithGoogle(credential);
      showToast('Signed in with Google!', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Google sign-in failed'));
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
              <span>Personal Style Studio</span>
            </div>
            <h1>Dress with confidence every day.</h1>
            <p>
              Sign in to access your personal wardrobe, upload clothing pieces,
              and curate outfits for college, work, and evenings out.
            </p>
          </div>

          <div className="auth-feature-pills">
            <span>Digital Wardrobe</span>
            <span>Outfit Pairing</span>
            <span>Private &amp; Synced</span>
          </div>
        </aside>

        <section className="auth-card">
          <div className="auth-card-header">
            <h2>Welcome Back</h2>
            <p>Log in to continue to your digital closet.</p>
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
            <span>or sign in with email</span>
          </div>

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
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
              <label htmlFor="login-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-control"
                  placeholder="Enter your password"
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

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', marginTop: 4 }}
            >
              <LogIn size={16} />
              <span>{submitting ? 'Signing In...' : 'Log In'}</span>
            </button>
          </form>

          <p className="auth-switch-text">
            Don&apos;t have an account yet?{' '}
            <Link to="/register" className="auth-switch-link">
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
