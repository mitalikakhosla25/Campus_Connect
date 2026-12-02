import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Check,
  ArrowUpRight,
  Share2,
  Loader2,
  Building2,
} from 'lucide-react';
import {
  getCategoryMeta,
  getDateParts,
  getSeatMetrics,
} from '../utils/eventHelpers';
import { useToast } from '../ToastContext';

export default function EventCard({
  event,
  isRegistered,
  onToggle,
  busy = false,
  localOffset = 0,
  previewOnly = false,
}) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const meta = getCategoryMeta(event.category);
  const dateParts = getDateParts(event.date);
  const { seatsLeft, fillPercent, status, taken, totalSeats } = getSeatMetrics(
    event,
    localOffset
  );

  async function handleShare() {
    const shareUrl = `${window.location.origin}/events/${event.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast(`Link copied for "${event.title}"`, 'info');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast('Share link ready in your address bar', 'info');
    }
  }

  return (
    <article className="event-card">
      <div className={`event-accent ${meta.accentClass}`} />

      <div className="event-card-body">
        <div className="event-card-top">
          <span className={`category-badge ${meta.badgeClass}`}>
            {event.category}
          </span>
          <div className="date-tile" aria-label={dateParts.full}>
            <span>{dateParts.month}</span>
            <strong>{dateParts.day}</strong>
          </div>
        </div>

        <div>
          <h3 className="event-title">
            {previewOnly ? (
              <span>{event.title || 'Untitled Campus Event'}</span>
            ) : (
              <Link to={`/events/${event.id}`}>{event.title}</Link>
            )}
          </h3>
          <div className="event-meta-list" style={{ marginTop: 8 }}>
            <span className="event-meta-item">
              <Building2 size={14} />
              <span>{event.club || 'Campus Club'}</span>
            </span>
            <span className="event-meta-item">
              <Users size={14} />
              <span>
                {taken}/{totalSeats} joined
              </span>
            </span>
          </div>
        </div>

        <div className="capacity-box">
          <div className="capacity-row">
            <span>
              {seatsLeft > 0 ? `${seatsLeft} seats left` : 'No seats remaining'}
            </span>
            <span className={`status-pill ${status.className}`}>
              {isRegistered ? 'Registered' : status.label}
            </span>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div
              className="progress-fill"
              style={{
                width: `${fillPercent}%`,
                background: meta.barColor,
              }}
            />
          </div>
        </div>

        <div className="event-card-actions">
          <button
            type="button"
            className={`btn-rsvp ${isRegistered ? 'is-registered' : ''}`}
            onClick={() => onToggle?.(event.id)}
            disabled={previewOnly || busy || (seatsLeft === 0 && !isRegistered)}
          >
            {busy ? (
              <>
                <Loader2 size={15} className="spin" />
                <span>Updating...</span>
              </>
            ) : isRegistered ? (
              <>
                <Check size={15} />
                <span>Going · Cancel</span>
              </>
            ) : seatsLeft === 0 ? (
              <span>Event Full</span>
            ) : (
              <span>Reserve Seat</span>
            )}
          </button>

          {!previewOnly && (
            <>
              <button
                type="button"
                className="icon-btn"
                onClick={handleShare}
                title="Copy event link"
                aria-label="Copy event link"
              >
                {copied ? <Check size={16} /> : <Share2 size={16} />}
              </button>
              <Link
                to={`/events/${event.id}`}
                className="icon-btn"
                title="Open event details"
                aria-label={`Open ${event.title} details`}
              >
                <ArrowUpRight size={17} />
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
