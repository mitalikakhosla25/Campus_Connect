import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { getEventImage, getSeatMetrics } from '../utils/eventHelpers';

const TRACKS = [
  {
    key: 'Tech',
    label: 'TECH',
    title: 'Hackathons & AI',
    lat: 0.72,
    lon: 0.55,
    image: '/images/tech-event.jpg',
    fallbackSub: 'Coding sprints & workshops',
  },
  {
    key: 'Cultural',
    label: 'ARTS',
    title: 'Cultural & Stage',
    lat: 1.55,
    lon: 2.55,
    image: '/images/cultural-event.jpg',
    fallbackSub: 'Music nights & dance battles',
  },
  {
    key: 'Sports',
    label: 'SPORTS',
    title: 'Varsity Arena',
    lat: 2.25,
    lon: 4.35,
    image: '/images/sports-event.jpg',
    fallbackSub: 'Inter-college tournaments',
  },
  {
    key: 'Predict',
    label: 'ML LAB',
    title: 'Placement Predictor',
    lat: 1.15,
    lon: 5.45,
    image: '/images/student-avatar.jpg',
    fallbackSub: 'Live scikit-learn readiness score',
    route: '/predict',
  },
];

/**
 * Interactive 3D wireframe sphere + campus radar nodes that respond to cursor movement,
 * click pulses, and track selection across desktop and mobile viewports.
 */
export default function InteractiveSphere({ events = [], onSelectCategory }) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const [activeKey, setActiveKey] = useState('Tech');
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const activeKeyRef = useRef(activeKey);

  useEffect(() => {
    activeKeyRef.current = activeKey;
  }, [activeKey]);

  const activeInfo = useMemo(() => {
    const track = TRACKS.find((t) => t.key === activeKey) || TRACKS[0];
    if (track.route) {
      return {
        ...track,
        badge: 'FASTAPI // v1',
        detail: 'Score CGPA, internships & coding readiness',
      };
    }

    const matching = events.filter((e) => e.category === track.key);
    const featured = matching[0];
    if (!featured) {
      return {
        ...track,
        badge: `${track.key.toUpperCase()} TRACK`,
        detail: track.fallbackSub,
      };
    }

    const { seatsLeft } = getSeatMetrics(featured);
    return {
      ...track,
      image: getEventImage(featured),
      title: featured.title,
      badge: `${matching.length} LIVE · ${seatsLeft} SEATS LEFT`,
      detail: `${featured.club} · ${featured.date}`,
      eventId: featured.id,
    };
  }, [activeKey, events]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let frameId = 0;
    let width = 0;
    let height = 0;

    const target = { x: 0, y: 0, active: false, px: -999, py: -999 };
    const current = { rotY: 0.3, rotX: 0.22, shiftX: 0, shiftY: 0, pulse: 0 };

    const RINGS = 16;
    const SEGMENTS = 30;
    let projectedNodes = [];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    function handlePointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      target.x = Math.max(-1.25, Math.min(1.25, nx));
      target.y = Math.max(-1.25, Math.min(1.25, ny));
      target.px = e.clientX - rect.left;
      target.py = e.clientY - rect.top;
      target.active =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (target.active) {
        setCoords({
          x: Math.round(nx * 90),
          y: Math.round(ny * 90),
        });
      }
    }

    function handleCanvasClick(e) {
      current.pulse = 1;
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Select nearest orbital campus node if tapped/clicked close to it
      let closest = null;
      let minDist = 48;
      for (const node of projectedNodes) {
        const d = Math.hypot(node.x - clickX, node.y - clickY);
        if (d < minDist) {
          minDist = d;
          closest = node.key;
        }
      }
      if (closest) {
        setActiveKey(closest);
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('click', handleCanvasClick);

    let time = 0;

    function projectPoint(x0, y0, z0, cosY, sinY, cosX, sinX, cx, cy, fov, radius) {
      const x1 = x0 * cosY - z0 * sinY;
      const z1 = z0 * cosY + x0 * sinY;
      const y2 = y0 * cosX - z1 * sinX;
      const z2 = z1 * cosX + y0 * sinX;
      const scale = fov / (fov + z2 + radius * 0.85);
      return {
        x: cx + x1 * scale,
        y: cy + y2 * scale,
        z: z2,
        scale,
      };
    }

    function render() {
      time += 0.008;
      current.pulse *= 0.93;

      const desiredRotY = time * 0.42 + target.x * 1.1;
      const desiredRotX = 0.22 + Math.sin(time * 0.55) * 0.1 - target.y * 0.78;
      current.rotY += (desiredRotY - current.rotY) * 0.08;
      current.rotX += (desiredRotX - current.rotX) * 0.08;
      current.shiftX += (target.x * 22 - current.shiftX) * 0.08;
      current.shiftY += (target.y * 16 - current.shiftY) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const isCompact = width < 460;
      const cx = width * 0.5 + current.shiftX * (isCompact ? 0.5 : 1);
      const cy = height * (isCompact ? 0.41 : 0.44) + current.shiftY * (isCompact ? 0.5 : 1);
      const radius = Math.min(width, height) * (isCompact ? 0.42 : 0.47) * (1 + current.pulse * 0.05);
      const fov = radius * 2.55;

      const isDark = theme === 'dark';
      const baseLineRgb = isDark ? '243, 242, 238' : '22, 22, 22';
      const accentRgb = '239, 62, 74';

      // Subtle architectural radar crosshairs + concentric guide rings (eliminates negative space)
      ctx.save();
      ctx.strokeStyle = `rgba(${baseLineRgb}, 0.07)`;
      ctx.lineWidth = 1;
      const step = 38;
      for (let gx = (width % step) * 0.5; gx < width; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = (height % step) * 0.5; gy < height; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Outer radar halo rings around sphere
      [1.18, 1.46].forEach((mult, idx) => {
        ctx.beginPath();
        ctx.setLineDash(idx === 0 ? [4, 6] : [2, 8]);
        ctx.strokeStyle =
          idx === 0
            ? `rgba(${accentRgb}, 0.28)`
            : `rgba(${baseLineRgb}, 0.14)`;
        ctx.arc(cx, cy, radius * mult, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.restore();

      const cosY = Math.cos(current.rotY);
      const sinY = Math.sin(current.rotY);
      const cosX = Math.cos(current.rotX);
      const sinX = Math.sin(current.rotX);

      // Build 3D sphere lattice
      const grid = [];
      for (let i = 0; i <= RINGS; i++) {
        const phi = (i / RINGS) * Math.PI;
        const ring = [];
        for (let j = 0; j < SEGMENTS; j++) {
          const theta = (j / SEGMENTS) * Math.PI * 2;
          const wave =
            Math.sin(phi * 3 - time * 2.1) * (0.028 + current.pulse * 0.07);
          const r = radius * (1 + wave);

          const x0 = r * Math.sin(phi) * Math.cos(theta);
          const y0 = r * Math.cos(phi);
          const z0 = r * Math.sin(phi) * Math.sin(theta);

          const p = projectPoint(
            x0,
            y0,
            z0,
            cosY,
            sinY,
            cosX,
            sinX,
            cx,
            cy,
            fov,
            radius
          );

          const dx = p.x - target.px;
          const dy = p.y - target.py;
          const dist = Math.hypot(dx, dy);
          const hot = target.active ? Math.max(0, 1 - dist / 125) : 0;

          ring.push({
            x: p.x + (hot > 0 ? (dx / (dist || 1)) * hot * -7 : 0),
            y: p.y + (hot > 0 ? (dy / (dist || 1)) * hot * -7 : 0),
            scale: p.scale,
            hot,
          });
        }
        grid.push(ring);
      }

      // Draw wireframe segments
      ctx.lineWidth = 0.85;
      for (let i = 0; i <= RINGS; i++) {
        for (let j = 0; j < SEGMENTS; j++) {
          const p = grid[i][j];
          const nextSeg = grid[i][(j + 1) % SEGMENTS];
          const depthAlpha = Math.max(0.1, Math.min(0.7, (p.scale - 0.42) * 0.95));
          const hotMix = Math.max(p.hot, nextSeg.hot);

          ctx.strokeStyle =
            hotMix > 0.14
              ? `rgba(${accentRgb}, ${Math.min(0.95, depthAlpha + hotMix * 0.6)})`
              : `rgba(${baseLineRgb}, ${depthAlpha * 0.48})`;

          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(nextSeg.x, nextSeg.y);
          ctx.stroke();

          if (i < RINGS) {
            const down = grid[i + 1][j];
            const downHot = Math.max(p.hot, down.hot);
            ctx.strokeStyle =
              downHot > 0.14
                ? `rgba(${accentRgb}, ${Math.min(0.95, depthAlpha + downHot * 0.6)})`
                : `rgba(${baseLineRgb}, ${depthAlpha * 0.48})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(down.x, down.y);
            ctx.stroke();
          }
        }
      }

      // Draw vertex nodes
      for (let i = 1; i < RINGS; i++) {
        for (let j = 0; j < SEGMENTS; j++) {
          const p = grid[i][j];
          const dotAlpha = Math.max(0.16, Math.min(0.92, (p.scale - 0.42) * 1.1));
          const dotSize = (1.1 + p.hot * 2.2) * p.scale;

          ctx.fillStyle =
            p.hot > 0.16
              ? `rgba(${accentRgb}, ${Math.min(1, 0.55 + p.hot * 0.45)})`
              : `rgba(${baseLineRgb}, ${dotAlpha})`;

          ctx.beginPath();
          ctx.arc(p.x, p.y, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Project 4 contextual Campus Track Beacon Nodes orbiting the sphere
      const nextNodes = [];
      for (const track of TRACKS) {
        const orbitR = radius * 1.12;
        const x0 = orbitR * Math.sin(track.lat) * Math.cos(track.lon);
        const y0 = orbitR * Math.cos(track.lat);
        const z0 = orbitR * Math.sin(track.lat) * Math.sin(track.lon);
        const p = projectPoint(
          x0,
          y0,
          z0,
          cosY,
          sinY,
          cosX,
          sinX,
          cx,
          cy,
          fov,
          radius
        );

        const isSelected = activeKeyRef.current === track.key;
        const nodeOpacity = Math.max(0.45, Math.min(1, p.scale * 0.95));

        // Beacon pulse ring
        if (isSelected) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${accentRgb}, 0.75)`;
          ctx.lineWidth = 1.5;
          ctx.arc(p.x, p.y, 11 + Math.sin(time * 4) * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Beacon core dot
        ctx.beginPath();
        ctx.fillStyle = isSelected
          ? `rgba(${accentRgb}, 1)`
          : `rgba(${baseLineRgb}, ${nodeOpacity})`;
        ctx.arc(p.x, p.y, isSelected ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fill();

        // Compact floating tag on canvas
        ctx.font = '700 10px "JetBrains Mono", monospace';
        const tagW = ctx.measureText(track.label).width + 14;
        const tagX = Math.max(8, Math.min(width - tagW - 8, p.x + 10));
        const tagY = Math.max(18, Math.min(height - 130, p.y - 10));

        ctx.fillStyle = isSelected
          ? '#ef3e4a'
          : isDark
            ? 'rgba(24,24,24,0.88)'
            : 'rgba(244,242,237,0.92)';
        ctx.fillRect(tagX, tagY, tagW, 20);
        ctx.strokeStyle = isSelected
          ? '#ef3e4a'
          : `rgba(${baseLineRgb}, 0.35)`;
        ctx.lineWidth = 1;
        ctx.strokeRect(tagX, tagY, tagW, 20);

        ctx.fillStyle = isSelected
          ? '#ffffff'
          : isDark
            ? '#f3f2ee'
            : '#161616';
        ctx.fillText(track.label, tagX + 7, tagY + 13.5);

        nextNodes.push({ key: track.key, x: p.x, y: p.y });
      }
      projectedNodes = nextNodes;

      frameId = window.requestAnimationFrame(render);
    }

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [theme]);

  return (
    <div className="sphere-stage">
      <div className="sphere-top-bar">
        <span className="sphere-status">
          <span className="hud-dot" />
          <span>CAMPUS RADAR // {coords.x}°, {coords.y}°</span>
        </span>
        <div className="radar-tabs" role="group" aria-label="Campus radar tracks">
          {TRACKS.map((track) => (
            <button
              key={track.key}
              type="button"
              onClick={() => setActiveKey(track.key)}
              className={`radar-tab ${activeKey === track.key ? 'active' : ''}`}
            >
              {track.label}
            </button>
          ))}
        </div>
      </div>

      <canvas ref={canvasRef} className="sphere-canvas" aria-hidden="true" />

      {/* Live Contextual Docked Card inside the Sphere Frame */}
      <div className="sphere-dock">
        <img
          src={activeInfo.image}
          alt={activeInfo.title}
          className="sphere-dock-img"
        />
        <div className="sphere-dock-body">
          <span className="mono-label" style={{ color: 'var(--accent)' }}>
            {activeInfo.badge}
          </span>
          <strong className="sphere-dock-title">{activeInfo.title}</strong>
          <span className="sphere-dock-sub">{activeInfo.detail}</span>
        </div>

        {activeInfo.route ? (
          <Link to={activeInfo.route} className="btn-crimson sphere-dock-cta">
            <Sparkles size={13} />
            <span>OPEN LAB</span>
          </Link>
        ) : (
          <button
            type="button"
            className="btn-crimson sphere-dock-cta"
            onClick={() => {
              onSelectCategory?.(activeInfo.key);
              document
                .getElementById('events-directory')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span>VIEW</span>
            <ArrowUpRight size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
