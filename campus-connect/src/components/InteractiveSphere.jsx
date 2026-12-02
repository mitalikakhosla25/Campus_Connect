import { useEffect, useRef } from 'react';
import { useTheme } from '../ThemeContext';

/**
 * Interactive 3D wireframe sphere + perspective lattice that rotates smoothly
 * with the user's cursor and emits a pulse wave on click.
 */
export default function InteractiveSphere() {
  const canvasRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let frameId = 0;
    let width = 0;
    let height = 0;

    // Cursor targets in normalized [-1, 1]
    const target = { x: 0, y: 0, active: false, px: -999, py: -999 };
    const current = { rotY: 0, rotX: 0.25, shiftX: 0, shiftY: 0, pulse: 0 };

    const RINGS = 18;
    const SEGMENTS = 32;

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
      target.x = Math.max(-1.4, Math.min(1.4, nx));
      target.y = Math.max(-1.4, Math.min(1.4, ny));
      target.px = e.clientX - rect.left;
      target.py = e.clientY - rect.top;
      target.active =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
    }

    function handleClick() {
      current.pulse = 1;
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('click', handleClick);

    let time = 0;

    function render() {
      time += 0.008;
      current.pulse *= 0.93;

      const desiredRotY = time * 0.45 + target.x * 1.15;
      const desiredRotX = 0.25 + Math.sin(time * 0.6) * 0.12 - target.y * 0.85;
      current.rotY += (desiredRotY - current.rotY) * 0.08;
      current.rotX += (desiredRotX - current.rotX) * 0.08;
      current.shiftX += (target.x * 26 - current.shiftX) * 0.08;
      current.shiftY += (target.y * 22 - current.shiftY) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + current.shiftX;
      const cy = height * 0.5 + current.shiftY;
      const radius = Math.min(width, height) * 0.43 * (1 + current.pulse * 0.06);
      const fov = radius * 2.7;

      const isDark = theme === 'dark';
      const baseLineRgb = isDark ? '243, 242, 238' : '24, 24, 24';
      const accentRgb = '239, 62, 74';

      const cosY = Math.cos(current.rotY);
      const sinY = Math.sin(current.rotY);
      const cosX = Math.cos(current.rotX);
      const sinX = Math.sin(current.rotX);

      // Build projected 3D grid vertices
      const grid = [];
      for (let i = 0; i <= RINGS; i++) {
        const phi = (i / RINGS) * Math.PI;
        const ring = [];
        for (let j = 0; j < SEGMENTS; j++) {
          const theta = (j / SEGMENTS) * Math.PI * 2;
          // Slight hyperbolic tunnel pinch when cursor is active
          const wave =
            Math.sin(phi * 3 - time * 2.2) * (0.03 + current.pulse * 0.08);
          const r = radius * (1 + wave);

          const x0 = r * Math.sin(phi) * Math.cos(theta);
          const y0 = r * Math.cos(phi);
          const z0 = r * Math.sin(phi) * Math.sin(theta);

          // Rotate around Y
          const x1 = x0 * cosY - z0 * sinY;
          const z1 = z0 * cosY + x0 * sinY;
          // Rotate around X
          const y2 = y0 * cosX - z1 * sinX;
          const z2 = z1 * cosX + y0 * sinX;

          const scale = fov / (fov + z2 + radius * 0.9);
          const sx = cx + x1 * scale;
          const sy = cy + y2 * scale;

          const dx = sx - target.px;
          const dy = sy - target.py;
          const dist = Math.hypot(dx, dy);
          const hot = target.active ? Math.max(0, 1 - dist / 120) : 0;

          ring.push({
            x: sx + (hot > 0 ? (dx / (dist || 1)) * hot * -8 : 0),
            y: sy + (hot > 0 ? (dy / (dist || 1)) * hot * -8 : 0),
            z: z2,
            scale,
            hot,
          });
        }
        grid.push(ring);
      }

      // Draw latitude & longitude wireframe segments
      ctx.lineWidth = 0.85;
      for (let i = 0; i <= RINGS; i++) {
        for (let j = 0; j < SEGMENTS; j++) {
          const p = grid[i][j];
          const nextSeg = grid[i][(j + 1) % SEGMENTS];
          const depthAlpha = Math.max(0.08, Math.min(0.65, (p.scale - 0.45) * 0.9));
          const hotMix = Math.max(p.hot, nextSeg.hot);

          ctx.strokeStyle =
            hotMix > 0.15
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
              downHot > 0.15
                ? `rgba(${accentRgb}, ${Math.min(0.95, depthAlpha + downHot * 0.6)})`
                : `rgba(${baseLineRgb}, ${depthAlpha * 0.48})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(down.x, down.y);
            ctx.stroke();
          }
        }
      }

      // Draw crisp intersection dots
      for (let i = 1; i < RINGS; i++) {
        for (let j = 0; j < SEGMENTS; j++) {
          const p = grid[i][j];
          const dotAlpha = Math.max(0.14, Math.min(0.9, (p.scale - 0.45) * 1.1));
          const dotSize = (1.1 + p.hot * 2.1) * p.scale;

          ctx.fillStyle =
            p.hot > 0.18
              ? `rgba(${accentRgb}, ${Math.min(1, 0.55 + p.hot * 0.45)})`
              : `rgba(${baseLineRgb}, ${dotAlpha})`;

          ctx.beginPath();
          ctx.arc(p.x, p.y, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      frameId = window.requestAnimationFrame(render);
    }

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('click', handleClick);
    };
  }, [theme]);

  return (
    <div className="sphere-stage">
      <canvas ref={canvasRef} className="sphere-canvas" aria-hidden="true" />
      <div className="sphere-hud">
        <span className="hud-dot" />
        <span>INTERACTIVE 3D MESH · MOVE CURSOR / CLICK</span>
      </div>
    </div>
  );
}
