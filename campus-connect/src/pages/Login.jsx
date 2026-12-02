import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LogIn,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useToast } from '../ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setError('');
    setSaving(true);

    try {
      await login(email, password);
      showToast('Welcome back to CampusConnect!', 'success');
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <main className="container page-shell">
      <div className="auth-shell">
        <aside className="auth-aside">
          <div>
            <span className="hero-kicker">
              <GraduationCap size={14} />
              <span>CampusConnect Portal</span>
            </span>
            <h2>Your campus schedule &amp; career toolkit in one place.</h2>
            <p style={{ color: 'rgba(255,255,255,0.88)', fontSize: 14 }}>
              Sign in to sync your event RSVPs across devices and manage club
              participation.
            </p>
          </div>

          <ul className="auth-perks">
            <li>
              <CheckCircle2 size={16} />
              <span>Instant 1-click seat reservations</span>
            </li>
            <li>
              <CheckCircle2 size={16} />
              <span>Track your registered campus sessions</span>
            </li>
            <li>
              <CheckCircle2 size={16} />
              <span>Interactive ML placement readiness lab</span>
            </li>
          </ul>
        </aside>

        <section className="auth-form-pane">
          <h1>Welcome back</h1>
          <p className="muted" style={{ marginTop: 0, marginBottom: 22 }}>
            Sign in with your campus account to continue.
          </p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                className="input-control"
                type="email"
                placeholder="you@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="password-wrap">
                <input
                  id="login-password"
                  className="input-control"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="alert-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={saving}>
              <LogIn size={16} />
              <span>{saving ? 'Signing in...' : 'Sign In'}</span>
            </button>

            <p className="muted" style={{ fontSize: 13.5, margin: '4px 0 0' }}>
              New to CampusConnect?{' '}
              <Link
                to="/register"
                style={{ color: 'var(--primary)', fontWeight: 700 }}
              >
                Create a student account
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
