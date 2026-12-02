import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  X,
  CalendarDays,
  Ticket,
  Users,
  ArrowUpRight,
  RefreshCw,
  Filter,
  Play,
  Award,
  Code2,
  Cpu,
  Music,
  LayoutGrid,
  List,
} from 'lucide-react';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { events as fallbackEvents } from '../data/events';
import { useAuth } from '../AuthContext';
import { useToast } from '../ToastContext';
import InteractiveSphere from '../components/InteractiveSphere';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';
import {
  CATEGORIES,
  getDateParts,
  getEventImage,
  getSeatMetrics,
} from '../utils/eventHelpers';

const HERO_PILLS = [
  { label: 'Hackathons', category: 'Tech' },
  { label: 'AI Workshops', category: 'Tech' },
  { label: 'Web Dev', category: 'Tech' },
  { label: 'Cultural Fest', category: 'Cultural' },
  { label: 'Dance Battles', category: 'Cultural' },
  { label: 'Music Nights', category: 'Cultural' },
  { label: 'Cricket Cup', category: 'Sports' },
  { label: 'Athletics', category: 'Sports' },
  { label: 'Placement ML', route: '/predict' },
];

export default function Home() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [viewMode, setViewMode] = useState('magazine');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [tourOpen, setTourOpen] = useState(false);

  const fetchCampusData = useCallback(async () => {
    try {
      const eventList = await getEvents();
      setEvents(eventList);
      setDemoMode(false);

      if (user) {
        try {
          const rsvps = await getMyRsvps();
          setRegisteredIds(rsvps.map((item) => item.id));
        } catch {
          setRegisteredIds([]);
        }
      }
    } catch {
      setEvents(fallbackEvents);
      setDemoMode(true);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    getEvents()
      .then(async (eventList) => {
        if (!active) return;
        setEvents(eventList);
        setDemoMode(false);
        if (user) {
          try {
            const rsvps = await getMyRsvps();
            if (active) setRegisteredIds(rsvps.map((item) => item.id));
          } catch {
            if (active) setRegisteredIds([]);
          }
        }
      })
      .catch(() => {
        if (!active) return;
        setEvents(fallbackEvents);
        setDemoMode(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  function handleRetryApi() {
    setLoading(true);
    fetchCampusData();
  }

  const categoryCounts = useMemo(() => {
    const counts = { All: events.length, Tech: 0, Cultural: 0, Sports: 0 };
    for (const ev of events) {
      if (counts[ev.category] !== undefined) counts[ev.category] += 1;
    }
    return counts;
  }, [events]);

  const totalOpenSeats = useMemo(
    () =>
      events.reduce((sum, ev) => {
        const extra = demoMode && registeredIds.includes(ev.id) ? 1 : 0;
        return sum + Math.max(0, ev.seats - ev.registered - extra);
      }, 0),
    [events, demoMode, registeredIds]
  );

  const spotlightEvent = useMemo(() => {
    if (!events.length) return null;
    const open = events.filter((ev) => ev.seats - ev.registered > 0);
    const pool = open.length ? open : events;
    return [...pool].sort((a, b) => a.date.localeCompare(b.date))[0];
  }, [events]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = events.filter((ev) => {
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.club.toLowerCase().includes(q);
      const matchesCat = category === 'All' || ev.category === category;
      const isMine = registeredIds.includes(ev.id);
      const extra = demoMode && isMine ? 1 : 0;
      const left = Math.max(0, ev.seats - ev.registered - extra);
      const matchesOpen = !onlyOpen || left > 0;
      const matchesMine = !onlyMine || isMine;
      return matchesQuery && matchesCat && matchesOpen && matchesMine;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'seats') {
        return b.seats - b.registered - (a.seats - a.registered);
      }
      if (sortBy === 'popular') {
        return b.registered - a.registered;
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return a.date.localeCompare(b.date);
    });
  }, [events, search, category, onlyOpen, onlyMine, registeredIds, demoMode, sortBy]);

  async function toggleRegister(id) {
    const isReg = registeredIds.includes(id);

    if (user && !demoMode) {
      setBusyId(id);
      try {
        const updated = isReg ? await cancelRsvp(id) : await rsvpEvent(id);
        setEvents((prev) => prev.map((ev) => (ev.id === id ? updated : ev)));
        setRegisteredIds((prev) =>
          isReg ? prev.filter((x) => x !== id) : [...prev, id]
        );
        showToast(
          isReg
            ? `RSVP cancelled for ${updated.title}`
            : `Seat confirmed for ${updated.title}!`,
          isReg ? 'info' : 'success'
        );
      } catch (err) {
        showToast(err.message || 'Could not update RSVP', 'error');
      } finally {
        setBusyId(null);
      }
      return;
    }

    setRegisteredIds((prev) =>
      isReg ? prev.filter((x) => x !== id) : [...prev, id]
    );
    showToast(
      isReg
        ? 'Removed from your preview schedule'
        : demoMode
          ? 'Seat reserved in preview mode'
          : 'Preview RSVP toggled — sign in to save permanently',
      isReg ? 'info' : 'success'
    );
  }

  function handleTopicPill(pill) {
    if (pill.category) {
      setCategory(pill.category);
      document
        .getElementById('events-directory')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  const spotlightMetrics = spotlightEvent
    ? getSeatMetrics(
        spotlightEvent,
        (demoMode || !user) && registeredIds.includes(spotlightEvent.id) ? 1 : 0
      )
    : null;

  return (
    <main className="frame-container">
      {/* Split Architectural Hero */}
      <section className="hero-editorial">
        <div className="hero-left">
          <div>
            <div className="hero-eyebrow">
              <span className="hero-eyebrow-dot" />
              <span>CAMPUS PULSE // SEASON 2026</span>
            </div>

            <h1 className="hero-display-title">
              <span className="hero-line">CAMPUS LIFE</span>
              <span className="hero-line">
                <span className="slash-highlight">
                  <span>IN CREATIVE</span>
                </span>
              </span>
              <span className="hero-line">
                <span className="slash-highlight alt">
                  <span>EVENTS &amp;</span>
                </span>
              </span>
              <span className="hero-line">PLACEMENT</span>
            </h1>

            <div className="hero-cta-row">
              <a href="#events-directory" className="btn-crimson">
                <span>EXPLORE EVENTS</span>
                <ArrowUpRight size={15} />
              </a>

              <button
                type="button"
                className="video-trigger"
                onClick={() => setTourOpen(true)}
              >
                <span className="video-avatar-wrap">
                  <img
                    src="/images/student-avatar.jpg"
                    alt="Student preview"
                  />
                  <span className="video-play-badge">
                    <Play size={14} fill="currentColor" />
                  </span>
                </span>
                <span>CAMPUS GALLERY</span>
              </button>
            </div>
          </div>

          <div className="topic-scatter" aria-label="Campus topics">
            {HERO_PILLS.map((pill) =>
              pill.route ? (
                <Link key={pill.label} to={pill.route} className="topic-pill">
                  {pill.label} ↗
                </Link>
              ) : (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => handleTopicPill(pill)}
                  className={`topic-pill ${category === pill.category ? 'active' : ''}`}
                >
                  {pill.label}
                </button>
              )
            )}
          </div>
        </div>

        <div className="hero-right">
          <InteractiveSphere
            events={events}
            onSelectCategory={(cat) => setCategory(cat)}
          />
        </div>
      </section>

      {/* Bottom 3-Column Strip */}
      <section className="hero-bottom-strip" aria-label="Campus highlights">
        <div className="strip-cell">
          <div className="club-marks">
            <span className="club-mark">
              <Code2 size={16} /> CODING CLUB
            </span>
            <span className="club-mark">
              <Cpu size={16} /> AI SOCIETY
            </span>
            <span className="club-mark">
              <Music size={16} /> MUSIC &amp; ARTS
            </span>
          </div>
        </div>

        <div className="strip-cell">
          <div className="avatar-stack">
            <img src="/images/student-avatar.jpg" alt="Student 1" />
            <img src="/images/tech-event.jpg" alt="Student 2" />
            <img src="/images/cultural-event.jpg" alt="Student 3" />
            <span className="avatar-chip">+99</span>
          </div>
          <div className="strip-stat">
            <strong>{totalOpenSeats}+</strong>
            <span>open student seats</span>
          </div>
        </div>

        <div className="strip-cell">
          <span className="rosette-badge" aria-hidden="true">
            <Award size={18} />
          </span>
          <div className="strip-stat">
            <strong>Placement Readiness Lab</strong>
            <span>Live ML score + instant event passes</span>
          </div>
        </div>
      </section>

      {demoMode && (
        <div className="demo-strip" role="status">
          <span>
            <strong>PREVIEW MODE:</strong> Backend API unreachable right now —
            displaying local campus showcase events.
          </span>
          <button
            type="button"
            className="btn-outline-sharp"
            onClick={handleRetryApi}
          >
            <RefreshCw size={13} />
            <span>RETRY API</span>
          </button>
        </div>
      )}

      {/* 4-Column Architectural Metrics */}
      <section className="metrics-strip" aria-label="Campus metrics">
        <StatCard
          label="Total Events"
          value={events.length}
          icon={CalendarDays}
          onClick={() => {
            setOnlyMine(false);
            setCategory('All');
          }}
        />
        <StatCard
          label="Visible Now"
          value={filtered.length}
          icon={Filter}
        />
        <StatCard
          label="Open Seats"
          value={totalOpenSeats}
          icon={Users}
        />
        <StatCard
          label={onlyMine ? 'My RSVPs (Active)' : 'My RSVPs (Filter)'}
          value={registeredIds.length}
          icon={Ticket}
          active={onlyMine}
          onClick={() => setOnlyMine((prev) => !prev)}
        />
      </section>

      {/* Featured Event Visual Showcase */}
      {spotlightEvent && spotlightMetrics && (
        <section className="spotlight-editorial" aria-label="Featured event">
          <div className="spotlight-photo-wrap">
            <img
              src={getEventImage(spotlightEvent)}
              alt={spotlightEvent.title}
            />
            <span className="photo-tag">
              FEATURED // {spotlightEvent.category.toUpperCase()}
            </span>
          </div>

          <div className="spotlight-content">
            <div>
              <span className="mono-label">
                NEXT UP · {getDateParts(spotlightEvent.date).full}
              </span>
              <h2 className="spotlight-title-lg">{spotlightEvent.title}</h2>
              <p className="muted" style={{ margin: '8px 0 0' }}>
                Hosted by <strong>{spotlightEvent.club}</strong> ·{' '}
                {spotlightMetrics.seatsLeft} of {spotlightMetrics.totalSeats}{' '}
                seats remaining
              </p>
            </div>

            <div className="capacity-meter">
              <div className="capacity-line">
                <span>LIVE FILL RATE</span>
                <span>{spotlightMetrics.fillPercent}%</span>
              </div>
              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{
                    width: `${spotlightMetrics.fillPercent}%`,
                    background: 'var(--accent)',
                  }}
                />
              </div>
            </div>

            <div className="mag-actions">
              <button
                type="button"
                className={
                  registeredIds.includes(spotlightEvent.id)
                    ? 'btn-outline-sharp is-active'
                    : 'btn-crimson'
                }
                onClick={() => toggleRegister(spotlightEvent.id)}
                disabled={
                  busyId === spotlightEvent.id ||
                  (spotlightMetrics.seatsLeft === 0 &&
                    !registeredIds.includes(spotlightEvent.id))
                }
              >
                {registeredIds.includes(spotlightEvent.id)
                  ? 'GOING · CANCEL RSVP'
                  : spotlightMetrics.seatsLeft === 0
                    ? 'SOLD OUT'
                    : 'RESERVE SPOT'}
              </button>
              <Link
                to={`/events/${spotlightEvent.id}`}
                className="btn-outline-sharp"
              >
                <span>DETAILS</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Filter & View Switcher Toolbar */}
      <section id="events-directory" className="editorial-toolbar">
        <div className="toolbar-row-main">
          <div className="search-frame">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search events or clubs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search events"
            />
            {search && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="sharp-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort events"
          >
            <option value="date">SORT: SOONEST DATE</option>
            <option value="popular">SORT: MOST POPULAR</option>
            <option value="seats">SORT: MOST SEATS LEFT</option>
            <option value="title">SORT: TITLE A–Z</option>
          </select>

          <div className="view-switcher" role="group" aria-label="Layout view">
            <button
              type="button"
              className={`view-btn ${viewMode === 'magazine' ? 'active' : ''}`}
              onClick={() => setViewMode('magazine')}
            >
              <LayoutGrid size={14} />
              <span>MAGAZINE</span>
            </button>
            <button
              type="button"
              className={`view-btn ${viewMode === 'index' ? 'active' : ''}`}
              onClick={() => setViewMode('index')}
            >
              <List size={14} />
              <span>INDEX</span>
            </button>
          </div>
        </div>

        <div className="toolbar-row-sub">
          <div className="filter-tabs" role="group" aria-label="Categories">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={c === category ? 'sharp-chip active' : 'sharp-chip'}
                onClick={() => setCategory(c)}
              >
                <span>{c.toUpperCase()}</span>
                <span>[{categoryCounts[c] ?? 0}]</span>
              </button>
            ))}
          </div>

          <div className="filter-tabs">
            <button
              type="button"
              className={`sharp-chip ${onlyOpen ? 'active' : ''}`}
              onClick={() => setOnlyOpen((prev) => !prev)}
            >
              OPEN SEATS ONLY
            </button>
            <button
              type="button"
              className={`sharp-chip ${onlyMine ? 'active' : ''}`}
              onClick={() => setOnlyMine((prev) => !prev)}
            >
              MY RSVPS [{registeredIds.length}]
            </button>
          </div>
        </div>
      </section>

      {/* Non-Basic Editorial Grid or Index List */}
      {loading ? (
        <div className="page-pad">
          <div className="editorial-skeleton" />
        </div>
      ) : filtered.length === 0 ? (
        <section className="editorial-empty">
          <span className="mono-label">NO RESULTS</span>
          <h3>NO MATCHING CAMPUS EVENTS</h3>
          <p className="muted">
            Adjust your search term or reset filters to view all sessions.
          </p>
          <button
            type="button"
            className="btn-outline-sharp"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setOnlyOpen(false);
              setOnlyMine(false);
            }}
          >
            RESET FILTERS
          </button>
        </section>
      ) : viewMode === 'index' ? (
        <section className="index-list">
          {filtered.map((ev, idx) => (
            <EventCard
              key={ev.id}
              event={ev}
              index={idx}
              variant="index"
              isRegistered={registeredIds.includes(ev.id)}
              onToggle={toggleRegister}
              busy={busyId === ev.id}
              localOffset={
                (demoMode || !user) && registeredIds.includes(ev.id) ? 1 : 0
              }
            />
          ))}
        </section>
      ) : (
        <section className="magazine-grid">
          {filtered.map((ev, idx) => (
            <EventCard
              key={ev.id}
              event={ev}
              index={idx}
              isLead={idx === 0 && filtered.length > 2}
              variant="magazine"
              isRegistered={registeredIds.includes(ev.id)}
              onToggle={toggleRegister}
              busy={busyId === ev.id}
              localOffset={
                (demoMode || !user) && registeredIds.includes(ev.id) ? 1 : 0
              }
            />
          ))}
        </section>
      )}

      {/* Interactive Campus Gallery Modal */}
      {tourOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box">
            <div className="mag-head-row">
              <span className="mono-label">CAMPUS VISUAL REEL // 2026</span>
              <button
                type="button"
                className="icon-square-btn"
                onClick={() => setTourOpen(false)}
                aria-label="Close gallery"
              >
                <X size={16} />
              </button>
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                textTransform: 'uppercase',
                margin: '10px 0 6px',
              }}
            >
              LIFE ACROSS TECH, ARTS &amp; ARENA
            </h2>
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>
              Explore live club moments from hackathons, cultural nights, and
              inter-college tournaments — or test your career readiness in the ML
              Placement Lab.
            </p>

            <div className="modal-gallery">
              <div className="modal-gallery-item">
                <img src="/images/tech-event.jpg" alt="Tech Hackathon" />
                <span>01 // HACKATHONS &amp; AI</span>
              </div>
              <div className="modal-gallery-item">
                <img src="/images/cultural-event.jpg" alt="Cultural Stage" />
                <span>02 // MUSIC &amp; DANCE FEST</span>
              </div>
              <div className="modal-gallery-item">
                <img src="/images/sports-event.jpg" alt="Sports Arena" />
                <span>03 // VARSITY TOURNAMENTS</span>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-outline-sharp"
                onClick={() => setTourOpen(false)}
              >
                CLOSE
              </button>
              <Link
                to="/predict"
                className="btn-crimson"
                onClick={() => setTourOpen(false)}
              >
                OPEN PLACEMENT LAB <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
