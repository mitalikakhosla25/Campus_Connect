import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, AlertCircle } from 'lucide-react';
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

      <header className="section-banner">
        <div>
          <span className="mono-label">ADMIN WORKSPACE // ORGANIZER STUDIO</span>
          <h1>
            HOST AN <span className="slash-highlight"><span>EVENT</span></span>
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            Configure your campus session on the left and inspect the live
            editorial preview on the right.
          </p>
        </div>
      </header>

      <div className="studio-split">
        <section className="lab-pane">
          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="ev-title">Event Title</label>
              <input
                id="ev-title"
                className="sharp-input"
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
                className="sharp-input"
                name="club"
                placeholder="e.g. Coding Club"
                value={form.club}
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label>Category</label>
              <div className="filter-tabs">
                {['Tech', 'Cultural', 'Sports'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={
                      form.category === cat ? 'sharp-chip active' : 'sharp-chip'
                    }
                    onClick={() => setForm({ ...form, category: cat })}
                  >
                    {cat.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="details-cells" style={{ border: '1px solid var(--border)' }}>
              <div className="detail-box" style={{ borderBottom: 'none' }}>
                <div className="field">
                  <label htmlFor="ev-date">Event Date</label>
                  <input
                    id="ev-date"
                    className="sharp-input"
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="detail-box" style={{ borderBottom: 'none' }}>
                <div className="field">
                  <label htmlFor="ev-seats">Total Seats</label>
                  <input
                    id="ev-seats"
                    className="sharp-input"
                    type="number"
                    min="1"
                    name="seats"
                    value={form.seats}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {error && (
              <div role="alert" className="alert-sharp">
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="btn-crimson" disabled={saving}>
              <Plus size={16} />
              <span>{saving ? 'PUBLISHING...' : 'PUBLISH EVENT'}</span>
            </button>
          </form>
        </section>

        <section className="lab-pane">
          <span className="mono-label" style={{ display: 'block', marginBottom: 14 }}>
            LIVE PREVIEW
          </span>
          <div style={{ border: '1px solid var(--border)' }}>
            <EventCard
              event={previewEvent}
              index={0}
              isRegistered={false}
              previewOnly
            />
          </div>
        </section>
      </div>
    </main>
  );
}
