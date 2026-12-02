import { lazy, Suspense, useState } from 'react';
import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import {
  CalendarDays,
  Sparkles,
  PlusCircle,
  LogOut,
  LogIn,
  UserPlus,
  Sun,
  Moon,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';
import Home from './pages/Home';
import Predict from './pages/Predict';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';
import { useToast } from './ToastContext';

const EventDetails = lazy(() => import('./pages/EventDetails'));
const CreateEvent = lazy(() => import('./pages/CreateEvent'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'CC';
}

export default function App() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setMobileOpen(false);

  function handleLogout() {
    logout();
    closeMenu();
    showToast('Signed out successfully', 'info');
  }

  return (
    <div className="app-shell">
      <div className="bg-aura" aria-hidden="true" />

      <header className="navbar-wrap">
        <nav className="navbar container" aria-label="Main navigation">
          <Link to="/" className="brand" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">
              <GraduationCap size={20} strokeWidth={2.2} />
            </span>
            <span className="brand-text">
              <strong>CampusConnect</strong>
              <small>Events &amp; Career Hub</small>
            </span>
          </Link>

          <div className="nav-links desktop-only">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'nav-pill active' : 'nav-pill'
              }
            >
              <CalendarDays size={16} />
              <span>Events Hub</span>
            </NavLink>

            <NavLink
              to="/predict"
              className={({ isActive }) =>
                isActive ? 'nav-pill active' : 'nav-pill'
              }
            >
              <Sparkles size={16} />
              <span>Placement Lab</span>
            </NavLink>

            {user?.role === 'admin' && (
              <NavLink
                to="/create"
                className={({ isActive }) =>
                  isActive ? 'nav-pill active' : 'nav-pill'
                }
              >
                <PlusCircle size={16} />
                <span>Host Event</span>
              </NavLink>
            )}
          </div>

          <div className="nav-actions desktop-only">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {user ? (
              <div className="user-pill">
                <span className="avatar">{getInitials(user.name)}</span>
                <div className="user-meta">
                  <span className="user-name">{user.name}</span>
                  <span className={`role-tag role-${user.role}`}>{user.role}</span>
                </div>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link
                  to="/login"
                  className={`btn-ghost ${location.pathname === '/login' ? 'is-current' : ''}`}
                >
                  <LogIn size={16} />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="btn-primary">
                  <UserPlus size={16} />
                  <span>Join Campus</span>
                </Link>
              </div>
            )}
          </div>

          <div className="mobile-controls">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="mobile-drawer container">
            <NavLink
              to="/"
              end
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive ? 'mobile-link active' : 'mobile-link'
              }
            >
              <CalendarDays size={18} />
              <span>Events Hub</span>
            </NavLink>
            <NavLink
              to="/predict"
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive ? 'mobile-link active' : 'mobile-link'
              }
            >
              <Sparkles size={18} />
              <span>Placement Lab</span>
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink
                to="/create"
                onClick={closeMenu}
                className={({ isActive }) =>
                  isActive ? 'mobile-link active' : 'mobile-link'
                }
              >
                <PlusCircle size={18} />
                <span>Host Event</span>
              </NavLink>
            )}
            <div className="mobile-divider" />
            {user ? (
              <div className="mobile-user-row">
                <div className="user-pill">
                  <span className="avatar">{getInitials(user.name)}</span>
                  <div className="user-meta">
                    <span className="user-name">{user.name}</span>
                    <span className={`role-tag role-${user.role}`}>{user.role}</span>
                  </div>
                </div>
                <button type="button" className="btn-ghost" onClick={handleLogout}>
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="mobile-auth-row">
                <Link to="/login" className="btn-ghost" onClick={closeMenu}>
                  <LogIn size={16} />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="btn-primary" onClick={closeMenu}>
                  <UserPlus size={16} />
                  <span>Join Campus</span>
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <div className="app-content">
        <Suspense
          fallback={
            <main className="container page-shell">
              <div className="skeleton-grid">
                <div className="skeleton-card" />
                <div className="skeleton-card" />
                <div className="skeleton-card" />
              </div>
            </main>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/events/:id" element={<EventDetails />} />
            <Route
              path="/create"
              element={
                <ProtectedRoute role="admin">
                  <CreateEvent />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/predict" element={<Predict />} />
            <Route
              path="*"
              element={
                <main className="container page-shell">
                  <section className="empty-state">
                    <h2>404 — Page not found</h2>
                    <p className="muted">
                      The campus route you tried to open doesn&apos;t exist.
                    </p>
                    <Link to="/" className="btn-primary">
                      Return to Events Hub
                    </Link>
                  </section>
                </main>
              }
            />
          </Routes>
        </Suspense>
      </div>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="brand-dot" />
            <span>CampusConnect</span>
            <span className="muted">· Student Events &amp; Placement Intelligence</span>
          </div>
          <div className="footer-links">
            <Link to="/">Events</Link>
            <Link to="/predict">Placement Lab</Link>
            {!user && <Link to="/login">Sign in</Link>}
          </div>
        </div>
      </footer>
    </div>
  );
}
