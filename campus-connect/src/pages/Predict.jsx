import { useState } from 'react';
import {
  Sparkles,
  Gauge,
  RotateCcw,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { ML_URL } from '../api';

const PRESETS = [
  {
    label: 'FRESHMAN EXPLORER',
    values: { cgpa: '6.8', internships: '0', projects: '2', coding_score: '48' },
  },
  {
    label: 'BALANCED BUILDER',
    values: { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' },
  },
  {
    label: 'PLACEMENT READY',
    values: { cgpa: '9.1', internships: '3', projects: '7', coding_score: '92' },
  },
];

const FIELDS = [
  { name: 'cgpa', label: 'CGPA', hint: '0.0 – 10.0', min: 0, max: 10, step: 0.1 },
  {
    name: 'internships',
    label: 'INTERNSHIPS',
    hint: '0 – 10',
    min: 0,
    max: 10,
    step: 1,
  },
  { name: 'projects', label: 'PROJECTS', hint: '0 – 20', min: 0, max: 20, step: 1 },
  {
    name: 'coding_score',
    label: 'CODING SCORE',
    hint: '0 – 100',
    min: 0,
    max: 100,
    step: 1,
  },
];

const emptyForm = PRESETS[1].values;

function readError(data) {
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`)
      .join(' | ');
  }
  return data.detail || 'Something went wrong';
}

export default function Predict() {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: String(value) }));
  }

  function applyPreset(values) {
    setForm(values);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (Object.values(form).some((v) => v === '')) {
      setError('Please fill every field before running a prediction.');
      return;
    }

    const payload = {
      cgpa: Number(form.cgpa),
      internships: Number(form.internships),
      projects: Number(form.projects),
      coding_score: Number(form.coding_score),
    };

    setLoading(true);
    try {
      const res = await fetch(`${ML_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(readError(data));

      setResult(data);
      setHistory((prev) => [
        {
          id: Date.now(),
          ...payload,
          percent: Math.round(data.placed_probability * 100),
          label: data.label,
          version: data.model_version,
        },
        ...prev.slice(0, 3),
      ]);
    } catch (err) {
      setResult(null);
      setError(
        err.message === 'Failed to fetch'
          ? `Could not reach ML service at ${ML_URL}. Verify CORS_ORIGINS or server status.`
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  const percent = result ? Math.round(result.placed_probability * 100) : 0;
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (percent / 100) * circumference;
  const gaugeColor =
    result?.label === 'likely' ? 'var(--emerald)' : 'var(--amber)';

  const profileStrengths = [
    {
      name: 'ACADEMIC (CGPA)',
      pct: Math.min(100, Math.round((Number(form.cgpa || 0) / 10) * 100)),
    },
    {
      name: 'INTERNSHIPS',
      pct: Math.min(100, Math.round((Number(form.internships || 0) / 4) * 100)),
    },
    {
      name: 'PROJECTS',
      pct: Math.min(100, Math.round((Number(form.projects || 0) / 8) * 100)),
    },
    {
      name: 'CODING SCORE',
      pct: Math.min(100, Math.round(Number(form.coding_score || 0))),
    },
  ];

  return (
    <main className="frame-container">
      <header className="section-banner">
        <div>
          <span className="mono-label">FASTAPI ML MICROSERVICE // READINESS LAB</span>
          <h1>
            PLACEMENT <span className="slash-highlight"><span>PREDICTOR</span></span>
          </h1>
          <p className="muted" style={{ margin: 0, maxWidth: 620 }}>
            Simulate academic and project profiles against the live scikit-learn
            inference service. Demo model trained on synthetic data.
          </p>
        </div>

        <button
          type="button"
          className="btn-outline-sharp"
          onClick={() => {
            setForm(emptyForm);
            setResult(null);
            setError('');
          }}
        >
          <RotateCcw size={14} />
          <span>RESET</span>
        </button>
      </header>

      <div className="lab-split">
        <section className="lab-pane">
          <span className="mono-label">01 // STUDENT PROFILE CONTROLS</span>
          <div className="preset-grid" style={{ marginTop: 14 }}>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="sharp-chip"
                onClick={() => applyPreset(preset.values)}
              >
                <Sparkles size={12} />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {FIELDS.map((field) => (
              <div key={field.name} className="slider-block">
                <div className="slider-top">
                  <label htmlFor={`num-${field.name}`}>
                    {field.label}{' '}
                    <span className="mono-label">({field.hint})</span>
                  </label>
                  <input
                    id={`num-${field.name}`}
                    type="number"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={form[field.name]}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    className="num-box"
                  />
                </div>
                <input
                  type="range"
                  aria-label={`${field.label} slider`}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={Number(form[field.name] || 0)}
                  onChange={(e) => updateField(field.name, e.target.value)}
                  className="range-input"
                />
              </div>
            ))}

            {error && (
              <div role="alert" className="alert-sharp" style={{ marginBottom: 14 }}>
                <AlertCircle size={15} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-crimson"
              style={{ width: '100%' }}
              disabled={loading}
            >
              <Gauge size={16} />
              <span>{loading ? 'SCORING PROFILE...' : 'RUN PLACEMENT PREDICTION'}</span>
            </button>
          </form>
        </section>

        <section className="lab-pane">
          <span className="mono-label">02 // INFERENCE OUTPUT &amp; BREAKDOWN</span>

          <div className="gauge-box">
            {result ? (
              <>
                <svg className="gauge-svg" viewBox="0 0 180 180">
                  <circle className="gauge-track" cx="90" cy="90" r={radius} />
                  <circle
                    className="gauge-progress"
                    cx="90"
                    cy="90"
                    r={radius}
                    stroke={gaugeColor}
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    transform="rotate(-90 90 90)"
                  />
                  <text x="90" y="88" textAnchor="middle" className="gauge-val">
                    {percent}%
                  </text>
                  <text x="90" y="112" textAnchor="middle" className="gauge-sub">
                    {result.label.toUpperCase()}
                  </text>
                </svg>
                <span className="mono-label">
                  MODEL {result.model_version.toUpperCase()} · VERDICT:{' '}
                  <strong
                    className={
                      result.label === 'likely' ? 'status-open' : 'status-fast'
                    }
                  >
                    {result.label.toUpperCase()}
                  </strong>
                </span>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                <TrendingUp size={28} color="var(--accent)" />
                <p className="mono-label" style={{ marginTop: 10 }}>
                  ADJUST SLIDERS &amp; RUN INFERENCE TO VIEW SCORE
                </p>
              </div>
            )}
          </div>

          <div className="factor-stack">
            {profileStrengths.map((item) => (
              <div key={item.name} className="capacity-meter">
                <div className="capacity-line">
                  <span>{item.name}</span>
                  <span>{item.pct}%</span>
                </div>
                <div className="meter-track">
                  <div
                    className="meter-fill"
                    style={{ width: `${item.pct}%`, background: 'var(--accent)' }}
                  />
                </div>
              </div>
            ))}
          </div>

          {history.length > 0 && (
            <div className="history-stack">
              <span className="mono-label">RECENT RUNS</span>
              {history.map((item) => (
                <div key={item.id} className="history-entry">
                  <span>
                    CGPA {item.cgpa} · {item.internships}I · {item.projects}P ·{' '}
                    {item.coding_score}C
                  </span>
                  <strong>
                    {item.percent}% ({item.label.toUpperCase()})
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
