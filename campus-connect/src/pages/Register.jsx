import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  UserPlus,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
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
      setError('Enter your name, valid email, and a password of at least 8 characters.');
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
    <main className="container page-shell">
      <div className="auth-shell">
        <aside className="auth-aside">
          <div>
            <span className="hero-kicker">
              <GraduationCap size={14} />
              <span>Join CampusConnect</span>
            </span>
            <h2>Get your student pass for every club &amp; fest.</h2>
            <p style={{ color: 'rgba(255,255,255,0.88)', fontSize: 14 }}>
              Create your account in seconds to RSVP for tech workshops, cultural
              nights, and sports meets.
            </p>
          </div>

          <ul className="auth-perks">
            <li>
              <CheckCircle2 size={16} />
              <span>Live seat availability &amp; instant confirmations</span>
            </li>
            <li>
              <CheckCircle2 size={16} />
              <span>Personal RSVP filter &amp; quick schedule view</span>
            </li>
            <li>
              <CheckCircle2 size={16} />
              <span>Placement Lab readiness simulations</span>
            </li>
          </ul>
        </aside>

        <section className="auth-form-pane">
          <h1>Create Account</h1>
          <p className="muted" style={{ marginTop: 0, marginBottom: 22 }}>
            Register as a student to start reserving campus seats.
          </p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                className="input-control"
                placeholder="e.g. Mitalika Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                className="input-control"
                type="email"
                placeholder="you@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-password">
                Password{' '}
                <span className="muted" style={{ fontWeight: 500 }}>
                  (minimum 8 characters)
                </span>
              </label>
              <div className="password-wrap">
                <input
                  id="reg-password"
                  className="input-control"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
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
              <UserPlus size={16} />
              <span>{saving ? 'Creating Account...' : 'Create Account'}</span>
            </button>

            <p className="muted" style={{ fontSize: 13.5, margin: '4px 0 0' }}>
              Already have an account?{' '}
              <Link
                to="/login"
                style={{ color: 'var(--primary)', fontWeight: 700 }}
              >
                Sign in here
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
