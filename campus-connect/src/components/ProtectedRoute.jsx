import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="container page-shell">
        <div className="skeleton-card" />
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return (
      <main className="container page-shell">
        <section className="empty-state">
          <ShieldAlert size={36} className="text-danger" />
          <h2>Organizer access required</h2>
          <p className="muted">
            Your account is signed in as <strong>{user.role}</strong>. Only campus
            admins can host or manage events.
          </p>
          <Link to="/" className="btn-primary">
            Back to Events Hub
          </Link>
        </section>
      </main>
    );
  }

  return children;
}
