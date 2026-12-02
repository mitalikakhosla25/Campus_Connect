import { useState } from 'react';
import {
  Sparkles,
  Gauge,
  RotateCcw,
  Cpu,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { ML_URL } from '../api';

const PRESETS = [
  {
    label: 'Freshman Explorer',
    values: { cgpa: '6.8', internships: '0', projects: '2', coding_score: '48' },
  },
  {
    label: 'Balanced Builder',
    values: { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' },
  },
  {
    label: 'Placement Ready',
    values: { cgpa: '9.1', internships: '3', projects: '7', coding_score: '92' },
  },
];

const FIELDS = [
  {
    name: 'cgpa',
    label: 'CGPA',
    hint: '0.0 to 10.0',
    min: 0,
    max: 10,
    step: 0.1,
  },
  {
    name: 'internships',
    label: 'Internships Completed',
    hint: '0 to 10',
    min: 0,
    max: 10,
    step: 1,
  },
  {
    name: 'projects',
    label: 'Verified Projects',
    hint: '0 to 20',
    min: 0,
    max: 20,
    step: 1,
  },
  {
    name: 'coding_score',
    label: 'Coding Assessment Score',
    hint: '0 to 100',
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
          ? `Could not reach the ML service on ${ML_URL}. Start the ML container or server to run live predictions.`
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
    result?.label === 'likely' ? 'var(--accent-emerald)' : 'var(--accent-amber)';

  const profileStrengths = [
    {
      name: 'Academic (CGPA)',
      pct: Math.min(100, Math.round((Number(form.cgpa || 0) / 10) * 100)),
      color: '#4f46e5',
    },
    {
      name: 'Internships',
      pct: Math.min(100, Math.round((Number(form.internships || 0) / 4) * 100)),
      color: '#0ea5e9',
    },
    {
      name: 'Projects',
      pct: Math.min(100, Math.round((Number(form.projects || 0) / 8) * 100)),
      color: '#10b981',
    },
    {
      name: 'Coding Score',
      pct: Math.min(100, Math.round(Number(form.coding_score || 0))),
      color: '#f59e0b',
    },
  ];

  return (
    <main className="container page-shell">
      <header className="page-header">
        <div>
          <span className="category-badge cat-tech" style={{ marginBottom: 8 }}>
            <Cpu size={13} />
            <span>ML Placement Readiness Lab</span>
          </span>
          <h1>Placement Predictor</h1>
          <p className="muted">
            Experiment with student readiness metrics and run live inference against
            the FastAPI ML model. Demo dataset only — never use automated scores for
            real hiring decisions.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setForm(emptyForm);
            setResult(null);
            setError('');
          }}
        >
          <RotateCcw size={15} />
          <span>Reset Inputs</span>
        </button>
      </header>

      <div className="lab-grid">
        <section className="panel-card">
          <h2 style={{ marginTop: 0, fontSize: 18 }}>1. Student Profile Controls</h2>
          <p className="muted" style={{ fontSize: 13, marginTop: 0 }}>
            Pick a quick persona or drag the sliders to test what-if scenarios.
          </p>

          <div className="preset-row">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="preset-btn"
                onClick={() => applyPreset(preset.values)}
              >
                <Sparkles size={13} />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {FIELDS.map((field) => (
              <div key={field.name} className="slider-field">
                <div className="slider-header">
                  <label htmlFor={`num-${field.name}`}>
                    {field.label}{' '}
                    <span className="muted" style={{ fontWeight: 500 }}>
                      ({field.hint})
                    </span>
                  </label>
                  <input
                    id={`num-${field.name}`}
                    type="number"
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    value={form[field.name]}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    className="slider-number-input"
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
                  className="range-slider"
                />
              </div>
            ))}

            {error && (
              <div role="alert" className="alert-error" style={{ marginBottom: 14 }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              <Gauge size={17} />
              <span>{loading ? 'Scoring Profile...' : 'Run Placement Prediction'}</span>
            </button>
          </form>
        </section>

        <section className="panel-card">
          <h2 style={{ marginTop: 0, fontSize: 18 }}>2. Prediction &amp; Readiness Gauge</h2>

          {result ? (
            <div className="gauge-wrap">
              <svg className="gauge-svg" viewBox="0 0 180 180">
                <circle className="gauge-bg" cx="90" cy="90" r={radius} />
                <circle
                  className="gauge-arc"
                  cx="90"
                  cy="90"
                  r={radius}
                  stroke={gaugeColor}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  transform="rotate(-90 90 90)"
                />
                <text
                  x="90"
                  y="88"
                  textAnchor="middle"
                  className="gauge-percent"
                >
                  {percent}%
                </text>
                <text
                  x="90"
                  y="112"
                  textAnchor="middle"
                  className="gauge-caption"
                >
                  {result.label.toUpperCase()}
                </text>
              </svg>

              <span
                className={`status-pill ${
                  result.label === 'likely' ? 'status-open' : 'status-fast'
                }`}
              >
                Model {result.model_version} · Verdict: {result.label}
              </span>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '28px 18px', marginBottom: 18 }}>
              <TrendingUp size={28} color="var(--primary)" />
              <strong>Ready to score</strong>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                Adjust the sliders on the left and click &ldquo;Run Placement
                Prediction&rdquo; to inspect the probability gauge.
              </p>
            </div>
          )}

          <div>
            <strong style={{ fontSize: 13.5 }}>Current Input Breakdown</strong>
            <div className="factor-list">
              {profileStrengths.map((item) => (
                <div key={item.name} className="factor-item">
                  <div className="factor-row">
                    <span>{item.name}</span>
                    <span className="muted">{item.pct}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${item.pct}%`, background: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {history.length > 0 && (
            <div style={{ marginTop: 22 }}>
              <strong style={{ fontSize: 13.5 }}>Recent Runs</strong>
              <div className="history-list">
                {history.map((item) => (
                  <div key={item.id} className="history-item">
                    <span>
                      CGPA {item.cgpa} · {item.internships} int · {item.projects} proj ·{' '}
                      {item.coding_score} code
                    </span>
                    <strong>
                      {item.percent}% ({item.label})
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
