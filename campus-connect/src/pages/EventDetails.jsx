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
  ArrowUpRight,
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
  getEventImage,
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
              setIsRegistered(
                mine.some((item) => String(item.id) === String(id))
              );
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
        isRegistered
          ? 'RSVP cancelled'
          : `You're registered for ${updated.title}!`,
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
      <main className="frame-container page-pad">
        <div className="editorial-skeleton" />
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="frame-container page-pad">
        <section className="editorial-empty">
          <span className="mono-label">UNAVAILABLE</span>
          <h2>EVENT NOT FOUND</h2>
          <p className="muted">{error || 'Event could not be loaded.'}</p>
          <Link to="/" className="btn-crimson">
            BACK TO EVENTS <ArrowUpRight size={15} />
          </Link>
        </section>
      </main>
    );
  }

  const meta = getCategoryMeta(event.category);
  const dateParts = getDateParts(event.date);
  const imageSrc = getEventImage(event);
  const { totalSeats, taken, seatsLeft, fillPercent, status } =
    getSeatMetrics(event);

  return (
    <main className="frame-container">
      <div
        style={{
          padding: '16px 26px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <Link to="/" className="header-link">
          <ArrowLeft size={15} />
          <span>BACK TO EVENTS HUB</span>
        </Link>
      </div>

      <article className="details-editorial" style={{ border: 'none' }}>
        <div className="details-banner-img">
          <img src={imageSrc} alt={event.title} />
          <span className="photo-tag">
            {event.category.toUpperCase()} // {meta.kicker}
          </span>
        </div>

        <header className="details-header-grid">
          <div>
            <span className="mono-label">
              {dateParts.full} · ORGANIZED BY {event.club.toUpperCase()}
            </span>
            <h1>{event.title}</h1>
          </div>

          <div className="mag-actions">
            <button
              type="button"
              className="btn-outline-sharp"
              onClick={handleShare}
            >
              <Share2 size={14} />
              <span>SHARE</span>
            </button>
            {user?.role === 'admin' && !demoMode && (
              <button
                type="button"
                className="btn-danger-sharp"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 size={14} />
                <span>DELETE</span>
              </button>
            )}
          </div>
        </header>

        <div className="details-split">
          <div className="details-cells">
            <div className="detail-box">
              <span className="mono-label">HOSTING CLUB</span>
              <strong>
                <Building2 size={16} />
                <span>{event.club}</span>
              </strong>
            </div>

            <div className="detail-box">
              <span className="mono-label">EVENT DATE</span>
              <strong>
                <Calendar size={16} />
                <span>{dateParts.full}</span>
              </strong>
            </div>

            <div className="detail-box">
              <span className="mono-label">ATTENDANCE</span>
              <strong>
                <Users size={16} />
                <span>
                  {taken} / {totalSeats} SEATS FILLED
                </span>
              </strong>
            </div>

            <div className="detail-box">
              <span className="mono-label">STATUS</span>
              <strong className={status.className}>
                <Ticket size={16} />
                <span>
                  {seatsLeft > 0 ? `${seatsLeft} SEATS LEFT` : 'SOLD OUT'}
                </span>
              </strong>
            </div>
          </div>

          <aside className="details-rsvp-pane">
            <div className="capacity-meter">
              <div className="capacity-line">
                <span>LIVE CAPACITY METER</span>
                <span>{fillPercent}%</span>
              </div>
              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{ width: `${fillPercent}%`, background: meta.barColor }}
                />
              </div>
            </div>

            <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
              {isRegistered
                ? 'Your seat is locked in. You can release it anytime if your schedule changes.'
                : seatsLeft > 0
                  ? 'Confirm your seat now before capacity fills up.'
                  : 'All seats for this session are currently filled.'}
            </p>

            <button
              type="button"
              className={
                isRegistered ? 'btn-outline-sharp is-active' : 'btn-crimson'
              }
              onClick={handleRsvpToggle}
              disabled={rsvpBusy || (seatsLeft === 0 && !isRegistered)}
            >
              {rsvpBusy ? (
                <span>UPDATING RSVP...</span>
              ) : isRegistered ? (
                <>
                  <Check size={15} />
                  <span>REGISTERED · CANCEL RSVP</span>
                </>
              ) : seatsLeft === 0 ? (
                <span>SOLD OUT</span>
              ) : (
                <>
                  <span>CONFIRM MY RSVP</span>
                  <ArrowUpRight size={15} />
                </>
              )}
            </button>
          </aside>
        </div>
      </article>

      {confirmOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box" style={{ maxWidth: 440 }}>
            <span className="mono-label">CONFIRM DELETION</span>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                textTransform: 'uppercase',
                margin: '8px 0',
              }}
            >
              DELETE &ldquo;{event.title}&rdquo;?
            </h3>
            <p className="muted" style={{ fontSize: 14 }}>
              This permanently removes the event and all student RSVPs
              associated with it.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-outline-sharp"
                onClick={() => setConfirmOpen(false)}
                disabled={deleting}
              >
                CANCEL
              </button>
              <button
                type="button"
                className="btn-crimson"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'DELETING...' : 'DELETE PERMANENTLY'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
