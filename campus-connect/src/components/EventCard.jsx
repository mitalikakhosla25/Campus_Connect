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
  getEventImage,
  getSeatMetrics,
} from '../utils/eventHelpers';
import { useToast } from '../ToastContext';

export default function EventCard({
  event,
  index = 0,
  isLead = false,
  variant = 'magazine',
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
  const imageSrc = getEventImage(event);
  const { seatsLeft, fillPercent, status, taken, totalSeats } = getSeatMetrics(
    event,
    localOffset
  );

  const itemNum = String(index + 1).padStart(2, '0');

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

  if (variant === 'index') {
    return (
      <article className="index-row">
        <img
          src={imageSrc}
          alt={event.title}
          className="index-thumb"
          loading="lazy"
        />

        <div>
          <span className="mono-label">
            #{itemNum} · {event.category} · {dateParts.month} {dateParts.day}
          </span>
          <h3 className="mag-title" style={{ fontSize: 18, margin: '4px 0' }}>
            <Link to={`/events/${event.id}`}>{event.title}</Link>
          </h3>
          <span className="muted" style={{ fontSize: 13 }}>
            {event.club}
          </span>
        </div>

        <div className="capacity-meter">
          <div className="capacity-line">
            <span>
              {taken}/{totalSeats} JOINED ({seatsLeft} LEFT)
            </span>
            <span className={status.className}>
              {isRegistered ? 'GOING' : status.label}
            </span>
          </div>
          <div className="meter-track">
            <div
              className="meter-fill"
              style={{ width: `${fillPercent}%`, background: meta.barColor }}
            />
          </div>
        </div>

        <div className="mag-actions">
          <button
            type="button"
            className={
              isRegistered ? 'btn-outline-sharp is-active' : 'btn-crimson'
            }
            onClick={() => onToggle?.(event.id)}
            disabled={busy || (seatsLeft === 0 && !isRegistered)}
          >
            {busy ? (
              <Loader2 size={14} className="spin" />
            ) : isRegistered ? (
              <>
                <Check size={14} />
                <span>GOING</span>
              </>
            ) : seatsLeft === 0 ? (
              <span>FULL</span>
            ) : (
              <span>RSVP</span>
            )}
          </button>
          <Link
            to={`/events/${event.id}`}
            className="icon-square-btn"
            aria-label={`Open ${event.title}`}
          >
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article className={`mag-item ${isLead ? 'is-lead' : ''}`}>
      <div className="mag-media">
        <img
          src={imageSrc}
          alt={`${event.title} — ${event.category} campus event`}
          loading="lazy"
        />
        <span className="mag-index">
          {itemNum} // {event.category.toUpperCase()}
        </span>
        <span className="mag-date-stamp">
          {dateParts.month} {dateParts.day}
        </span>
      </div>

      <div className="mag-body">
        <div>
          <div className="mag-head-row">
            <span className="mono-label">{meta.kicker}</span>
            <span className={`mono-label ${status.className}`}>
              {isRegistered ? '● REGISTERED' : status.label}
            </span>
          </div>

          <h3 className="mag-title">
            {previewOnly ? (
              <span>{event.title || 'UNTITLED CAMPUS EVENT'}</span>
            ) : (
              <Link to={`/events/${event.id}`}>{event.title}</Link>
            )}
          </h3>

          <div className="mag-meta">
            <span>
              <Building2 size={14} />
              {event.club || 'Campus Club'}
            </span>
            <span>
              <Users size={14} />
              {taken}/{totalSeats} seats
            </span>
          </div>
        </div>

        <div className="capacity-meter">
          <div className="capacity-line">
            <span>
              {seatsLeft > 0 ? `${seatsLeft} SEATS REMAINING` : 'CAPACITY FULL'}
            </span>
            <span>{fillPercent}%</span>
          </div>
          <div className="meter-track" aria-hidden="true">
            <div
              className="meter-fill"
              style={{
                width: `${fillPercent}%`,
                background: meta.barColor,
              }}
            />
          </div>
        </div>

        <div className="mag-actions">
          <button
            type="button"
            className={
              isRegistered ? 'btn-outline-sharp is-active' : 'btn-crimson'
            }
            onClick={() => onToggle?.(event.id)}
            disabled={previewOnly || busy || (seatsLeft === 0 && !isRegistered)}
          >
            {busy ? (
              <>
                <Loader2 size={14} className="spin" />
                <span>UPDATING...</span>
              </>
            ) : isRegistered ? (
              <>
                <Check size={14} />
                <span>GOING · CANCEL</span>
              </>
            ) : seatsLeft === 0 ? (
              <span>SOLD OUT</span>
            ) : (
              <>
                <span>RESERVE SEAT</span>
                <ArrowUpRight size={14} />
              </>
            )}
          </button>

          {!previewOnly && (
            <>
              <button
                type="button"
                className="icon-square-btn"
                onClick={handleShare}
                title="Copy event link"
                aria-label="Copy event link"
              >
                {copied ? <Check size={15} /> : <Share2 size={15} />}
              </button>
              <Link
                to={`/events/${event.id}`}
                className="icon-square-btn"
                title="Open details"
                aria-label={`Open ${event.title} details`}
              >
                <ArrowUpRight size={16} />
              </Link>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
