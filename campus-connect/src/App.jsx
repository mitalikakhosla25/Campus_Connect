import { lazy, Suspense, useState } from 'react';
import { Routes, Route, NavLink, Link } from 'react-router-dom';
import {
  ArrowUpRight,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Plus,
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
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'CC'
  );
}

export default function App() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMenu = () => setMobileOpen(false);

  function handleLogout() {
    logout();
    closeMenu();
    showToast('Signed out of CampusConnect', 'info');
  }

  return (
    <div className="app-shell">
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header">
        <div className="frame-container header-bar">
          <Link to="/" className="brand-mark-link" onClick={closeMenu}>
            <span className="brand-square" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="brand-name">CampusConnect</span>
          </Link>

          <nav className="header-nav desktop-only" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'header-link active' : 'header-link'
              }
            >
              EVENTS
            </NavLink>
            <NavLink
              to="/predict"
              className={({ isActive }) =>
                isActive ? 'header-link active' : 'header-link'
              }
            >
              PLACEMENT LAB
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink
                to="/create"
                className={({ isActive }) =>
                  isActive ? 'header-link active' : 'header-link'
                }
              >
                <Plus size={14} />
                HOST EVENT
              </NavLink>
            )}
          </nav>

          <div className="header-actions desktop-only">
            <button
              type="button"
              className="theme-switch-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span>{theme === 'dark' ? 'LIGHT' : 'DARK'}</span>
            </button>

            {user ? (
              <div className="header-user">
                <span className="header-avatar">{getInitials(user.name)}</span>
                <span className="header-user-label">
                  {user.name} <em>[{user.role}]</em>
                </span>
                <button
                  type="button"
                  className="btn-outline-sharp"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <LogOut size={14} />
                  <span>LOGOUT</span>
                </button>
              </div>
            ) : (
              <div className="header-auth-pair">
                <Link to="/register" className="header-link">
                  REGISTER
                </Link>
                <Link to="/login" className="btn-crimson">
                  <span>LOG IN</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            )}
          </div>

          <div className="mobile-controls">
            <button
              type="button"
              className="theme-switch-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              type="button"
              className="theme-switch-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="frame-container mobile-drawer">
            <NavLink to="/" end onClick={closeMenu} className="mobile-nav-item">
              EVENTS HUB
            </NavLink>
            <NavLink to="/predict" onClick={closeMenu} className="mobile-nav-item">
              PLACEMENT LAB
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink to="/create" onClick={closeMenu} className="mobile-nav-item">
                HOST EVENT
              </NavLink>
            )}
            <div className="mobile-drawer-footer">
              {user ? (
                <>
                  <span className="mono-label">
                    {user.name} ({user.role})
                  </span>
                  <button
                    type="button"
                    className="btn-outline-sharp"
                    onClick={handleLogout}
                  >
                    LOGOUT
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="btn-outline-sharp"
                  >
                    REGISTER
                  </Link>
                  <Link to="/login" onClick={closeMenu} className="btn-crimson">
                    LOG IN <ArrowUpRight size={14} />
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <div className="app-main">
        <Suspense
          fallback={
            <main className="frame-container page-pad">
              <div className="editorial-skeleton" />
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
                <main className="frame-container page-pad">
                  <section className="editorial-empty">
                    <span className="mono-label">ERROR // 404</span>
                    <h2>ROUTE NOT FOUND</h2>
                    <p className="muted">
                      The requested campus route does not exist.
                    </p>
                    <Link to="/" className="btn-crimson">
                      BACK TO EVENTS <ArrowUpRight size={15} />
                    </Link>
                  </section>
                </main>
              }
            />
          </Routes>
        </Suspense>
      </div>

      <footer className="site-footer">
        <div className="frame-container footer-grid">
          <div className="footer-cell">
            <span className="brand-square" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <strong>CampusConnect</strong>
            <span className="mono-label">CAMPUS EVENTS &amp; ML LAB</span>
          </div>
          <div className="footer-cell footer-nav">
            <Link to="/">EVENTS</Link>
            <Link to="/predict">PLACEMENT LAB</Link>
            <Link to="/login">PORTAL LOGIN</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
