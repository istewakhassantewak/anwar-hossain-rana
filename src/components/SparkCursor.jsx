import { useEffect, useRef } from 'react';

const MAX_SPARKS = 160;
const MAX_BOLTS = 24;
const MAX_TRAIL = 14;

function buildLightningPoints(x, y, angle, length, outPts) {
  outPts.length = 0;
  const segments = 4 + Math.floor(Math.random() * 4);
  let cx = x;
  let cy = y;
  outPts.push(cx, cy);
  const step = length / segments;
  for (let i = 1; i <= segments; i++) {
    const a = angle + (Math.random() - 0.5) * 1.1;
    cx += Math.cos(a) * step;
    cy += Math.sin(a) * step;
    outPts.push(cx, cy);
  }
}

export default function SparkCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sparks = Array.from({ length: MAX_SPARKS }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      max: 1,
      size: 1,
      hot: false,
    }));

    const bolts = Array.from({ length: MAX_BOLTS }, () => ({
      pts: [],
      life: 0,
      max: 1,
      width: 1,
      bright: false,
    }));

    const trail = [];
    let sparkCursor = 0;
    let boltCursor = 0;
    let curX = -9999;
    let curY = -9999;
    let prevX = -9999;
    let prevY = -9999;
    let velocity = 0;
    let glowIntensity = 0;
    let rafId = 0;
    let running = false;
    let prevTime = performance.now();
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    resize();

    const spawnSpark = (x, y, dx, dy, speedNorm) => {
      const s = sparks[sparkCursor];
      sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
      const angle = Math.atan2(dy, dx) + Math.PI + (Math.random() - 0.5) * 2.6;
      const spd = 0.05 + Math.random() * 0.25 * (0.5 + speedNorm);
      s.x = x;
      s.y = y;
      s.vx = Math.cos(angle) * spd + dx * 0.02;
      s.vy = Math.sin(angle) * spd + dy * 0.02;
      s.max = s.life = 250 + Math.random() * 400;
      s.size = 0.6 + Math.random() * 1.6;
      s.hot = Math.random() < 0.16;
    };

    const spawnBolt = (x, y, speedNorm, bright) => {
      const b = bolts[boltCursor];
      boltCursor = (boltCursor + 1) % MAX_BOLTS;
      const len =
        (12 + Math.random() * 28) * (bright ? 1.8 : 1) * (0.6 + speedNorm * 0.6);
      buildLightningPoints(x, y, Math.random() * Math.PI * 2, len, b.pts);
      b.max = b.life = bright ? 160 : 75 + Math.random() * 80;
      b.width = bright ? 1.6 : 0.6 + Math.random() * 0.8;
      b.bright = bright;
    };

    const animate = (now) => {
      const dt = Math.min(48, now - prevTime);
      prevTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = 'lighter';

      let hasActive = false;

      glowIntensity *= Math.pow(0.992, dt);
      if (glowIntensity > 0.02) {
        hasActive = true;
        const grad = ctx.createRadialGradient(curX, curY, 0, curX, curY, 72);
        grad.addColorStop(0, `rgba(255, 0, 30, ${0.16 * glowIntensity})`);
        grad.addColorStop(1, 'rgba(255, 0, 30, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(curX - 72, curY - 72, 144, 144);
      }

      while (trail.length && now - trail[0].t > 240) {
        trail.shift();
      }

      if (trail.length > 1) {
        hasActive = true;
        ctx.lineCap = 'round';
        for (let i = 1; i < trail.length; i++) {
          const alpha = 1 - (now - trail[i].t) / 240;
          ctx.strokeStyle = `rgba(175, 0, 22, ${alpha * 0.65})`;
          ctx.lineWidth = 3.2 * alpha;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 36, 42, ${alpha * 0.58})`;
          ctx.lineWidth = 0.9 * alpha;
          ctx.stroke();
        }
      }

      for (let i = 0; i < bolts.length; i++) {
        const b = bolts[i];
        if (b.life <= 0) continue;
        b.life -= dt;
        hasActive = true;
        const flicker = Math.random() < 0.25 ? 0.45 : 1;
        const alpha = Math.max(0, b.life / b.max) * flicker;
        ctx.beginPath();
        ctx.moveTo(b.pts[0], b.pts[1]);
        for (let j = 2; j < b.pts.length; j += 2) {
          ctx.lineTo(b.pts[j], b.pts[j + 1]);
        }
        ctx.shadowBlur = b.bright ? 14 : 8;
        ctx.shadowColor = 'rgba(255, 0, 30, 0.42)';
        ctx.strokeStyle = `rgba(255, 32, 32, ${alpha * 0.85})`;
        ctx.lineWidth = b.width * 2;
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * (b.bright ? 0.8 : 0.45)})`;
        ctx.lineWidth = b.width * 0.5;
        ctx.stroke();
      }

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        if (s.life <= 0) continue;
        s.life -= dt;
        hasActive = true;
        const alpha = Math.max(0, s.life / s.max);
        const oldX = s.x;
        const oldY = s.y;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.985;
        s.vy *= 0.985;

        ctx.strokeStyle = `rgba(${s.hot ? '255, 255, 255' : '255, 32, 32'}, ${alpha * 0.9})`;
        ctx.lineWidth = s.size * alpha;
        ctx.beginPath();
        ctx.moveTo(oldX - s.vx * 18, oldY - s.vy * 18);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }

      velocity *= Math.pow(0.95, dt / 16);

      if (hasActive) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        running = false;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      curX = e.clientX;
      curY = e.clientY;
      if (prevX < -999) {
        prevX = curX;
        prevY = curY;
      }

      const dx = curX - prevX;
      const dy = curY - prevY;
      const dist = Math.hypot(dx, dy);
      velocity = Math.min(1.5, velocity * 0.6 + dist / 40);

      const now = performance.now();
      trail.push({ x: curX, y: curY, t: now });
      if (trail.length > MAX_TRAIL) trail.shift();

      const spawnCount = Math.min(
        8,
        Math.floor(dist / 6) + (Math.random() < 0.4 ? 1 : 0)
      );
      for (let i = 0; i < spawnCount; i++) {
        const t = Math.random();
        spawnSpark(prevX + dx * t, prevY + dy * t, dx, dy, velocity);
      }

      if (Math.random() < 0.16 + velocity * 0.42) {
        spawnBolt(curX, curY, velocity, false);
      }
      if (dist > 42 && Math.random() < 0.28) {
        spawnBolt(curX, curY, velocity, true);
      }

      glowIntensity = Math.min(1, glowIntensity + dist / 110);
      prevX = curX;
      prevY = curY;

      if (!running) {
        running = true;
        prevTime = now;
        rafId = window.requestAnimationFrame(animate);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="spark-cursor"
    />
  );
}
