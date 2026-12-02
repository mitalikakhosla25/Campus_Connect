import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Building2,
  Users,
  Check,
  Trash2,
  Share2,
  Ticket,
} from 'lucide-react';
import {
  getEvent,
  deleteEvent,
  getMyRsvps,
  rsvpEvent,
  cancelRsvp,
} from '../api';
import { events as fallbackEvents } from '../data/events';
import { useAuth } from '../AuthContext';
import { useToast } from '../ToastContext';
import {
  getCategoryMeta,
  getDateParts,
  getSeatMetrics,
} from '../utils/eventHelpers';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [resolvedId, setResolvedId] = useState(null);
  const [error, setError] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  const loading = resolvedId !== id;

  useEffect(() => {
    let cancelled = false;

    getEvent(id)
      .then(async (data) => {
        if (cancelled) return;
        setEvent(data);
        setError('');
        setDemoMode(false);
        if (user) {
          try {
            const mine = await getMyRsvps();
            if (!cancelled) {
              setIsRegistered(mine.some((item) => String(item.id) === String(id)));
            }
          } catch {
            // Keep default false if RSVP list cannot be loaded
          }
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const localMatch = fallbackEvents.find(
          (item) => String(item.id) === String(id)
        );
        if (localMatch) {
          setEvent(localMatch);
          setDemoMode(true);
          setError('');
        } else {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setResolvedId(id);
      });

    return () => {
      cancelled = true;
    };
  }, [id, user]);

  async function handleRsvpToggle() {
    if (!event) return;
    if (!user || demoMode) {
      showToast(
        demoMode
          ? 'Preview mode active — connect API to persist RSVPs'
          : 'Please sign in to RSVP for this event',
        'info'
      );
      if (!user && !demoMode) navigate('/login');
      return;
    }

    setRsvpBusy(true);
    try {
      const updated = isRegistered ? await cancelRsvp(id) : await rsvpEvent(id);
      setEvent(updated);
      setIsRegistered(!isRegistered);
      showToast(
        isRegistered ? 'RSVP cancelled' : `You're registered for ${updated.title}!`,
        isRegistered ? 'info' : 'success'
      );
    } catch (err) {
      showToast(err.message || 'RSVP action failed', 'error');
    } finally {
      setRsvpBusy(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteEvent(id);
      showToast('Event deleted', 'info');
      navigate('/');
    } catch (err) {
      showToast(err.message || 'Could not delete event', 'error');
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Event link copied to clipboard', 'info');
    } catch {
      showToast('Copy the URL from your browser address bar', 'info');
    }
  }

  if (loading) {
    return (
      <main className="container page-shell">
        <div className="skeleton-card" />
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="container page-shell">
        <section className="empty-state">
          <h2>Event unavailable</h2>
          <p className="error">{error || 'Event not found'}</p>
          <Link to="/" className="btn-primary">
            Back to Events Hub
          </Link>
        </section>
      </main>
    );
  }

  const meta = getCategoryMeta(event.category);
  const dateParts = getDateParts(event.date);
  const { totalSeats, taken, seatsLeft, fillPercent, status } =
    getSeatMetrics(event);

  return (
    <main className="container page-shell">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        <span>Back to Events Hub</span>
      </Link>

      <article className="details-card">
        <div className={`event-accent ${meta.accentClass}`} />

        <header className="details-hero">
          <div>
            <span className={`category-badge ${meta.badgeClass}`}>
              {event.category}
            </span>
            <h1>{event.title}</h1>
            <p className="muted" style={{ margin: 0 }}>
              Organized by <strong>{event.club}</strong> · {dateParts.full}
            </p>
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleShare}
            >
              <Share2 size={15} />
              <span>Share</span>
            </button>
            {user?.role === 'admin' && !demoMode && (
              <button
                type="button"
                className="btn-danger"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 size={15} />
                <span>Delete Event</span>
              </button>
            )}
          </div>
        </header>

        <div className="details-body">
          <div className="detail-info-grid">
            <div className="detail-tile">
              <small>Hosting Club</small>
              <strong>
                <Building2 size={16} />
                <span>{event.club}</span>
              </strong>
            </div>

            <div className="detail-tile">
              <small>Event Date</small>
              <strong>
                <Calendar size={16} />
                <span>{dateParts.full}</span>
              </strong>
            </div>

            <div className="detail-tile">
              <small>Registered Attendees</small>
              <strong>
                <Users size={16} />
                <span>
                  {taken} of {totalSeats} seats filled
                </span>
              </strong>
            </div>

            <div className="detail-tile">
              <small>Availability Status</small>
              <strong>
                <Ticket size={16} />
                <span className={`status-pill ${status.className}`}>
                  {seatsLeft > 0 ? `${seatsLeft} seats left` : 'Sold Out'}
                </span>
              </strong>
            </div>
          </div>

          <aside className="details-sidebar">
            <div className="capacity-row">
              <span>Live Seat Capacity</span>
              <span>{fillPercent}% full</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${fillPercent}%`, background: meta.barColor }}
              />
            </div>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>
              {isRegistered
                ? 'Your seat is confirmed! You can cancel anytime if plans change.'
                : seatsLeft > 0
                  ? 'Reserve your spot now before capacity fills up.'
                  : 'All seats for this session are currently claimed.'}
            </p>
            <button
              type="button"
              className={`btn-rsvp ${isRegistered ? 'is-registered' : ''}`}
              onClick={handleRsvpToggle}
              disabled={rsvpBusy || (seatsLeft === 0 && !isRegistered)}
            >
              {rsvpBusy ? (
                <span>Updating RSVP...</span>
              ) : isRegistered ? (
                <>
                  <Check size={16} />
                  <span>Registered · Cancel RSVP</span>
                </>
              ) : seatsLeft === 0 ? (
                <span>Sold Out</span>
              ) : (
                <span>Confirm My RSVP</span>
              )}
            </button>
          </aside>
        </div>
      </article>

      {confirmOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3 style={{ marginTop: 0 }}>Delete &ldquo;{event.title}&rdquo;?</h3>
            <p className="muted">
              This permanently removes the event and all student RSVPs associated
              with it.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmOpen(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
