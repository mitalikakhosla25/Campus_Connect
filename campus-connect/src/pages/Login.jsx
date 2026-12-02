import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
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
    <main className="frame-container">
      <div className="auth-split">
        <aside className="auth-visual-pane">
          <img
            src="/images/tech-event.jpg"
            alt="Campus hackathon"
            className="auth-visual-bg"
          />
          <div className="auth-visual-inner">
            <span className="mono-label" style={{ color: '#e4e2dc' }}>
              CAMPUSCONNECT // PORTAL ACCESS
            </span>
            <h2>YOUR CAMPUS PASS &amp; CAREER LAB</h2>
            <p style={{ fontSize: 14, color: 'rgba(243,242,238,0.85)' }}>
              Sign in to manage event reservations and sync your campus
              schedule across sessions.
            </p>
          </div>

          <ul className="auth-list auth-visual-inner">
            <li>
              <CheckCircle2 size={15} color="#ef3e4a" />
              <span>Instant one-click seat RSVPs</span>
            </li>
            <li>
              <CheckCircle2 size={15} color="#ef3e4a" />
              <span>Real-time capacity updates</span>
            </li>
            <li>
              <CheckCircle2 size={15} color="#ef3e4a" />
              <span>ML Placement Readiness simulator</span>
            </li>
          </ul>
        </aside>

        <section className="lab-pane">
          <span className="mono-label">ACCOUNT SIGN IN</span>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              textTransform: 'uppercase',
              margin: '8px 0 6px',
            }}
          >
            WELCOME BACK
          </h1>
          <p className="muted" style={{ marginTop: 0, marginBottom: 24 }}>
            Enter your campus credentials to continue.
          </p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                className="sharp-input"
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
                  className="sharp-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-eye"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="alert-sharp">
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn-crimson" disabled={saving}>
              <span>{saving ? 'SIGNING IN...' : 'LOG IN'}</span>
              <ArrowUpRight size={15} />
            </button>

            <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
              New here?{' '}
              <Link
                to="/register"
                style={{ color: 'var(--accent)', fontWeight: 700 }}
              >
                Create a student account ↗
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
