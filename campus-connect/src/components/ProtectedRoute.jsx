import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../AuthContext';

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="frame-container page-pad">
        <div className="editorial-skeleton" />
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return (
      <main className="frame-container page-pad">
        <section className="editorial-empty">
          <ShieldAlert size={34} color="var(--accent)" />
          <span className="mono-label">ACCESS RESTRICTED</span>
          <h2>ORGANIZER PERMISSIONS REQUIRED</h2>
          <p className="muted">
            Signed in as <strong>{user.role}</strong>. Only campus admins can
            create or manage events.
          </p>
          <Link to="/" className="btn-crimson">
            RETURN TO EVENTS <ArrowUpRight size={15} />
          </Link>
        </section>
      </main>
    );
  }

  return children;
}
