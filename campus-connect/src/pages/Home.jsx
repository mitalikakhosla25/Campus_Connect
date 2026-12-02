import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  X,
  CalendarDays,
  Ticket,
  Sparkles,
  Users,
  ArrowRight,
  RefreshCw,
  Filter,
} from 'lucide-react';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { events as fallbackEvents } from '../data/events';
import { useAuth } from '../AuthContext';
import { useToast } from '../ToastContext';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';
import { CATEGORIES, getDateParts } from '../utils/eventHelpers';

export default function Home() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyMine, setOnlyMine] = useState(false);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [busyId, setBusyId] = useState(null);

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
          ? 'Seat reserved in interactive preview mode'
          : 'Preview RSVP toggled — sign in to save to your account',
      isReg ? 'info' : 'success'
    );
  }

  return (
    <main className="container page-shell">
      <section className="hero-banner">
        <div className="hero-copy">
          <span className="hero-kicker">
            <Sparkles size={13} />
            <span>Student Life &amp; Career Hub</span>
          </span>
          <h1>Discover what&apos;s happening across campus today.</h1>
          <p>
            Explore coding sprints, cultural fests, and sports tournaments — reserve
            your seat in one click or benchmark your placement readiness with ML.
          </p>
          <div className="hero-actions">
            <a href="#events-directory" className="hero-btn-light">
              <span>Browse Events</span>
              <ArrowRight size={16} />
            </a>
            <Link to="/predict" className="hero-btn-glass">
              <Sparkles size={16} />
              <span>Open Placement Lab</span>
            </Link>
          </div>
        </div>

        {spotlightEvent && (
          <div className="hero-spotlight">
            <div className="spotlight-label">
              <span>Next Up Spotlight</span>
              <span>{spotlightEvent.category}</span>
            </div>
            <h2 className="spotlight-title">{spotlightEvent.title}</h2>
            <p className="spotlight-meta">
              Hosted by {spotlightEvent.club} ·{' '}
              {getDateParts(spotlightEvent.date).full}
            </p>
            <Link to={`/events/${spotlightEvent.id}`} className="spotlight-link">
              <span>View event details</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      {demoMode && (
        <div className="demo-banner" role="status">
          <span>
            <strong>Interactive Preview Mode:</strong> Backend API isn&apos;t reachable
            right now, so sample campus events are loaded locally.
          </span>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleRetryApi}
          >
            <RefreshCw size={14} />
            <span>Retry API</span>
          </button>
        </div>
      )}

      <section className="stats-grid" aria-label="Campus metrics">
        <StatCard
          label="Total Campus Events"
          value={events.length}
          icon={CalendarDays}
          tone="indigo"
          onClick={() => {
            setOnlyMine(false);
            setCategory('All');
          }}
        />
        <StatCard
          label="Matching Filter"
          value={filtered.length}
          icon={Filter}
          tone="cyan"
        />
        <StatCard
          label="Open Seats Available"
          value={totalOpenSeats}
          icon={Users}
          tone="emerald"
        />
        <StatCard
          label={onlyMine ? 'Showing My RSVPs' : 'My RSVPs (click to filter)'}
          value={registeredIds.length}
          icon={Ticket}
          tone="amber"
          active={onlyMine}
          onClick={() => setOnlyMine((prev) => !prev)}
        />
      </section>

      <section id="events-directory" className="toolbar-card">
        <div className="toolbar-top">
          <div className="search-box">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              placeholder="Search by event name or organizing club..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search events"
            />
            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearch('')}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort events"
          >
            <option value="date">Sort: Soonest Date</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="seats">Sort: Most Seats Left</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>

        <div className="toolbar-bottom">
          <div className="chip-row" role="group" aria-label="Event categories">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={c === category ? 'filter-chip active' : 'filter-chip'}
                onClick={() => setCategory(c)}
              >
                <span>{c}</span>
                <span className="chip-count">{categoryCounts[c] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="toggle-pills">
            <button
              type="button"
              className={`filter-chip ${onlyOpen ? 'active' : ''}`}
              onClick={() => setOnlyOpen((prev) => !prev)}
            >
              <span>Open Seats Only</span>
            </button>
            <button
              type="button"
              className={`filter-chip ${onlyMine ? 'active' : ''}`}
              onClick={() => setOnlyMine((prev) => !prev)}
            >
              <span>My RSVPs ({registeredIds.length})</span>
            </button>
          </div>
        </div>
      </section>

      {loading ? (
        <section className="skeleton-grid" aria-label="Loading events">
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </section>
      ) : filtered.length === 0 ? (
        <section className="empty-state">
          <h3>No matching campus events</h3>
          <p className="muted">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setOnlyOpen(false);
              setOnlyMine(false);
            }}
          >
            Reset all filters
          </button>
        </section>
      ) : (
        <section className="events-grid">
          {filtered.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              isRegistered={registeredIds.includes(ev.id)}
              onToggle={toggleRegister}
              busy={busyId === ev.id}
              localOffset={
                demoMode || !user
                  ? registeredIds.includes(ev.id)
                    ? 1
                    : 0
                  : 0
              }
            />
          ))}
        </section>
      )}
    </main>
  );
}
