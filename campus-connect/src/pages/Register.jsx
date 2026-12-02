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

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 8) {
      setError(
        'Enter your name, valid email, and a password of at least 8 characters.'
      );
      return;
    }

    setError('');
    setSaving(true);

    try {
      await register(name, email, password);
      showToast('Account created! Welcome to CampusConnect.', 'success');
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
            src="/images/cultural-event.jpg"
            alt="Campus cultural festival"
            className="auth-visual-bg"
          />
          <div className="auth-visual-inner">
            <span className="mono-label" style={{ color: '#e4e2dc' }}>
              STUDENT ONBOARDING // 2026
            </span>
            <h2>JOIN EVERY CLUB, HACKATHON &amp; FEST</h2>
            <p style={{ fontSize: 14, color: 'rgba(243,242,238,0.85)' }}>
              Create your CampusConnect pass in seconds to claim seats and
              benchmark placement readiness.
            </p>
          </div>

          <ul className="auth-list auth-visual-inner">
            <li>
              <CheckCircle2 size={15} color="#ef3e4a" />
              <span>Live seat reservation &amp; cancellation</span>
            </li>
            <li>
              <CheckCircle2 size={15} color="#ef3e4a" />
              <span>Personal RSVP tracking filter</span>
            </li>
            <li>
              <CheckCircle2 size={15} color="#ef3e4a" />
              <span>Access to ML Placement Lab</span>
            </li>
          </ul>
        </aside>

        <section className="lab-pane">
          <span className="mono-label">NEW STUDENT ACCOUNT</span>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              textTransform: 'uppercase',
              margin: '8px 0 6px',
            }}
          >
            CREATE ACCOUNT
          </h1>
          <p className="muted" style={{ marginTop: 0, marginBottom: 24 }}>
            Register to start booking campus seats.
          </p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                className="sharp-input"
                placeholder="e.g. Mitalika Khosla"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                className="sharp-input"
                type="email"
                placeholder="you@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-password">Password (Min 8 chars)</label>
              <div className="password-wrap">
                <input
                  id="reg-password"
                  className="sharp-input"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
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
              <span>{saving ? 'CREATING...' : 'REGISTER'}</span>
              <ArrowUpRight size={15} />
            </button>

            <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
              Already registered?{' '}
              <Link
                to="/login"
                style={{ color: 'var(--accent)', fontWeight: 700 }}
              >
                Sign in here ↗
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
