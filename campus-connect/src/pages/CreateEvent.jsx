import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, PlusCircle, Sparkles, AlertCircle } from 'lucide-react';
import { createEvent } from '../api';
import { useToast } from '../ToastContext';
import EventCard from '../components/EventCard';

const emptyForm = {
  title: '',
  club: '',
  category: 'Tech',
  date: '2026-12-30',
  seats: '60',
};

export default function CreateEvent() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (
      !form.title.trim() ||
      !form.club.trim() ||
      !form.date ||
      Number(form.seats) <= 0
    ) {
      setError('Please fill all fields. Seats must be greater than 0.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      await createEvent({ ...form, seats: Number(form.seats), registered: 0 });
      showToast(`"${form.title}" published to Events Hub!`, 'success');
      navigate('/');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const previewEvent = {
    id: 'preview',
    title: form.title || 'AI & Robotics Demo Day',
    club: form.club || 'Innovation Cell',
    category: form.category,
    date: form.date || '2026-12-30',
    seats: Math.max(1, Number(form.seats) || 60),
    registered: 0,
  };

  return (
    <main className="container page-shell">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        <span>Back to Events Hub</span>
      </Link>

      <header className="page-header">
        <div>
          <span className="category-badge cat-tech" style={{ marginBottom: 8 }}>
            <Sparkles size={13} />
            <span>Organizer Studio</span>
          </span>
          <h1>Host a Campus Event</h1>
          <p className="muted">
            Publish a new club session, hackathon, or tournament with a live card
            preview.
          </p>
        </div>
      </header>

      <div className="studio-grid">
        <section className="panel-card">
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="ev-title">Event Title</label>
              <input
                id="ev-title"
                className="input-control"
                name="title"
                placeholder="e.g. Winter Hack Sprint 2026"
                value={form.title}
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label htmlFor="ev-club">Organizing Club</label>
              <input
                id="ev-club"
                className="input-control"
                name="club"
                placeholder="e.g. Coding Club"
                value={form.club}
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label>Category</label>
              <div className="chip-row">
                {['Tech', 'Cultural', 'Sports'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={
                      form.category === cat ? 'filter-chip active' : 'filter-chip'
                    }
                    onClick={() => setForm({ ...form, category: cat })}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="detail-info-grid">
              <div className="field">
                <label htmlFor="ev-date">Event Date</label>
                <input
                  id="ev-date"
                  className="input-control"
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label htmlFor="ev-seats">Total Seats</label>
                <input
                  id="ev-seats"
                  className="input-control"
                  type="number"
                  min="1"
                  name="seats"
                  value={form.seats}
                  onChange={handleChange}
                />
              </div>
            </div>

            {error && (
              <div role="alert" className="alert-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={saving}>
              <PlusCircle size={17} />
              <span>{saving ? 'Publishing Event...' : 'Publish Event'}</span>
            </button>
          </form>
        </section>

        <section className="panel-card">
          <h2 style={{ marginTop: 0, fontSize: 17 }}>Live Card Preview</h2>
          <p className="muted" style={{ fontSize: 13, marginTop: 0 }}>
            This is how students will see your event on the CampusConnect hub.
          </p>
          <EventCard event={previewEvent} isRegistered={false} previewOnly />
        </section>
      </div>
    </main>
  );
}
