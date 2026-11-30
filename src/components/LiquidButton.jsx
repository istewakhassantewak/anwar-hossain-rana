import { useEffect, useRef } from 'react';

function sdCapsule(px, py, hw, hh) {
  const ax = Math.max(Math.abs(px) - Math.max(0, hw - hh), 0);
  return Math.hypot(ax, py) - hh;
}

function closestBorderPoint(px, py, hw, hh) {
  const innerW = Math.max(0, hw - hh);
  const cx = Math.max(-innerW, Math.min(innerW, px));
  const dx = px - cx;
  const dy = py;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x: cx + (dx / len) * hh,
    y: (dy / len) * hh,
    nx: dx / len,
    ny: dy / len,
  };
}

export default function LiquidButton({
  children,
  onClick,
  href,
  target,
  rel,
  variant = 'primary',
  type = 'button',
  className = '',
  ariaLabel,
  disabled = false,
}) {
  const btnRef = useRef(null);
  const canvasRef = useRef(null);
  const triggerRippleRef = useRef(null);

  useEffect(() => {
    const el = btnRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    if (disabled) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const PAD = 56;
    const isPrimary = variant === 'primary';
    let isVisible = true;
    let rafId = 0;
    let running = false;
    let width = 160;
    let height = 48;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const state = {
      hover: false,
      down: false,
      mousePresent: false,
      mx: 0,
      my: 0,
      lift: 0,
      liftV: 0,
      press: 0,
      pressV: 0,
      pressTarget: 0,
      magX: 0,
      magY: 0,
      tiltX: 0,
      tiltY: 0,
      time: 0,
    };

    // Organic liquid tendrils reaching from pill rim toward nearby cursor
    const strands = Array.from({ length: 5 }, (_, idx) => ({
      active: false,
      progress: 0,
      anchorX: 0,
      anchorY: 0,
      nx: 0,
      ny: 0,
      tipX: 0,
      tipY: 0,
      phase: idx * 1.37 + Math.random() * 2,
      spread: (idx - 2) * 11,
      thick: 2.2 + (idx % 3) * 0.95,
    }));

    // Expanding click shockwave ripples
    const ripples = [];

    const resize = () => {
      const rect = el.getBoundingClientRect();
      width = Math.max(40, rect.width);
      height = Math.max(28, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round((width + PAD * 2) * dpr);
      canvas.height = Math.round((height + PAD * 2) * dpr);
      canvas.style.width = `${width + PAD * 2}px`;
      canvas.style.height = `${height + PAD * 2}px`;
    };
    resize();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(resize)
        : null;
    if (ro) ro.observe(el);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { rootMargin: '100px' }
          )
        : null;
    if (io) io.observe(el);

    const startLoop = () => {
      if (!running) {
        running = true;
        prevTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const spawnRipple = (localX, localY, amp = 1) => {
      ripples.push({
        x: localX,
        y: localY,
        age: 0,
        maxAge: 0.72,
        amp,
      });
      if (ripples.length > 5) ripples.shift();
      startLoop();
    };
    triggerRippleRef.current = spawnRipple;

    const springStep = (valKey, velKey, target, omega, zeta, dt) => {
      state[velKey] +=
        (omega * omega * (target - state[valKey]) -
          2 * zeta * omega * state[velKey]) *
        dt;
      state[valKey] += state[velKey] * dt;
    };

    let prevTime = performance.now();

    const tick = (now) => {
      if (!isVisible || document.hidden) {
        running = false;
        return;
      }

      const dt = Math.min((now - prevTime) / 1000, 0.04);
      prevTime = now;
      state.time += dt;

      const hw = width * 0.5;
      const hh = height * 0.5;
      const relX = state.mx - hw;
      const relY = state.my - hh;
      const dist = state.mousePresent
        ? sdCapsule(relX, relY, hw, hh)
        : 9999;

      const isInside = state.mousePresent && dist <= 2;
      const reach = 96;
      const nearFactor =
        state.mousePresent && dist > 0 && dist < reach
          ? Math.max(0, 1 - dist / reach)
          : 0;

      // Update specular CSS spotlight coordinates
      if (isInside || nearFactor > 0.15) {
        const bx = Math.round(Math.max(0, Math.min(100, (state.mx / width) * 100)));
        const by = Math.round(Math.max(0, Math.min(100, (state.my / height) * 100)));
        el.style.setProperty('--bx', `${bx}%`);
        el.style.setProperty('--by', `${by}%`);
      }

      // Spring-damped lift & press physics
      const targetLift = isInside ? 1 : nearFactor * 0.35;
      springStep('lift', 'liftV', targetLift, 16, 0.78, dt);
      springStep('press', 'pressV', state.pressTarget, 28, 0.7, dt);

      // Subtle 3D magnetic translation & perspective tilt
      const targetMagX = isInside
        ? Math.max(-5, Math.min(5, (relX / Math.max(1, hw)) * 4.5))
        : nearFactor * Math.max(-4, Math.min(4, (relX / Math.max(1, hw)) * 3.5));
      const targetMagY = isInside
        ? Math.max(-4, Math.min(4, (relY / Math.max(1, hh)) * 3.5)) - state.lift * 2.5
        : nearFactor * Math.max(-3, Math.min(3, (relY / Math.max(1, hh)) * 2.5));
      const targetTiltX = isInside
        ? Math.max(-9, Math.min(9, (-relY / Math.max(1, hh)) * 7))
        : 0;
      const targetTiltY = isInside
        ? Math.max(-10, Math.min(10, (relX / Math.max(1, hw)) * 8))
        : 0;

      const lerpRate = 1 - Math.exp(-14 * dt);
      state.magX += (targetMagX - state.magX) * lerpRate;
      state.magY += (targetMagY - state.magY) * lerpRate;
      state.tiltX += (targetTiltX - state.tiltX) * lerpRate;
      state.tiltY += (targetTiltY - state.tiltY) * lerpRate;

      const scale = 1 + state.lift * 0.022 - state.press * 0.048;
      el.style.transform = `perspective(700px) translate3d(${state.magX.toFixed(
        2
      )}px, ${state.magY.toFixed(2)}px, 0) rotateX(${state.tiltX.toFixed(
        2
      )}deg) rotateY(${state.tiltY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

      // Draw organic tendrils + ripples onto overflow canvas
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width + PAD * 2, height + PAD * 2);

      const cx = PAD + hw;
      const cy = PAD + hh;
      let anyVisualActive = false;

      // Update & draw tendrils reaching out when cursor nears capsule border
      const anchor = closestBorderPoint(relX, relY, hw, hh);
      const wantStrands = nearFactor > 0.08 && !state.down ? Math.ceil(nearFactor * 5) : 0;

      for (let i = 0; i < strands.length; i++) {
        const s = strands[i];
        const shouldBeActive = i < wantStrands;

        if (shouldBeActive) {
          s.active = true;
          s.progress += (1 - s.progress) * (1 - Math.exp(-13 * dt));

          const tx = -anchor.ny;
          const ty = anchor.nx;
          const wobble =
            Math.sin(state.time * 4.5 + s.phase) * (2.5 + (1 - nearFactor) * 4);
          const offset = s.spread * (0.45 + 0.55 * nearFactor);

          const rawAx = anchor.x + tx * offset;
          const rawAy = anchor.y + ty * offset;
          const snappedAnchor = closestBorderPoint(rawAx, rawAy, hw, hh);

          s.anchorX = cx + snappedAnchor.x;
          s.anchorY = cy + snappedAnchor.y;
          s.nx = snappedAnchor.nx;
          s.ny = snappedAnchor.ny;

          const targetTipX =
            cx + relX + tx * wobble * 0.45 - snappedAnchor.nx * 3;
          const targetTipY =
            cy + relY + ty * wobble * 0.45 - snappedAnchor.ny * 3;

          if (s.progress < 0.12) {
            s.tipX = s.anchorX;
            s.tipY = s.anchorY;
          }
          s.tipX += (targetTipX - s.tipX) * (1 - Math.exp(-18 * dt));
          s.tipY += (targetTipY - s.tipY) * (1 - Math.exp(-18 * dt));
        } else {
          s.active = false;
          s.progress *= Math.exp(-14 * dt);
          s.tipX += (s.anchorX - s.tipX) * (1 - Math.exp(-18 * dt));
          s.tipY += (s.anchorY - s.tipY) * (1 - Math.exp(-18 * dt));
        }

        if (s.progress > 0.03) {
          anyVisualActive = true;
          const dx = s.tipX - s.anchorX;
          const dy = s.tipY - s.anchorY;
          const len = Math.hypot(dx, dy);
          if (len > 1.5) {
            const ux = dx / len;
            const uy = dy / len;
            const px = -uy;
            const py = ux;

            const stretchRatio = Math.min(1, len / 92);
            const baseR = (4.2 + s.thick * 1.3) * s.progress;
            const midR = Math.max(0.8, baseR * (0.42 - stretchRatio * 0.2));
            const tipR = Math.max(1.3, (2.3 + s.thick * 0.5) * s.progress);

            const midX =
              (s.anchorX + s.tipX) * 0.5 +
              px * Math.sin(state.time * 5 + s.phase) * 3.5;
            const midY =
              (s.anchorY + s.tipY) * 0.5 +
              py * Math.sin(state.time * 5 + s.phase) * 3.5;

            // Dark liquid obsidian neck + glowing edge outline
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(s.anchorX + px * baseR, s.anchorY + py * baseR);
            ctx.quadraticCurveTo(
              midX + px * midR,
              midY + py * midR,
              s.tipX + px * tipR,
              s.tipY + py * tipR
            );
            ctx.arc(
              s.tipX,
              s.tipY,
              tipR,
              Math.atan2(py, px),
              Math.atan2(-py, -px),
              false
            );
            ctx.quadraticCurveTo(
              midX - px * midR,
              midY - py * midR,
              s.anchorX - px * baseR,
              s.anchorY - py * baseR
            );
            ctx.closePath();

            const grad = ctx.createLinearGradient(
              s.anchorX,
              s.anchorY,
              s.tipX,
              s.tipY
            );
            if (isPrimary) {
              grad.addColorStop(0, `rgba(18, 8, 12, ${0.92 * s.progress})`);
              grad.addColorStop(0.65, `rgba(216, 30, 47, ${0.78 * s.progress})`);
              grad.addColorStop(1, `rgba(255, 70, 90, ${0.95 * s.progress})`);
            } else {
              grad.addColorStop(0, `rgba(14, 14, 18, ${0.92 * s.progress})`);
              grad.addColorStop(0.7, `rgba(165, 175, 200, ${0.65 * s.progress})`);
              grad.addColorStop(1, `rgba(240, 245, 255, ${0.9 * s.progress})`);
            }

            ctx.shadowBlur = 12;
            ctx.shadowColor = isPrimary
              ? 'rgba(255, 18, 56, 0.55)'
              : 'rgba(220, 230, 255, 0.35)';
            ctx.fillStyle = grad;
            ctx.fill();

            // Thin specular highlight spine along tendril
            ctx.shadowBlur = 0;
            ctx.beginPath();
            ctx.moveTo(s.anchorX + px * baseR * 0.28, s.anchorY + py * baseR * 0.28);
            ctx.quadraticCurveTo(
              midX + px * midR * 0.25,
              midY + py * midR * 0.25,
              s.tipX,
              s.tipY
            );
            ctx.strokeStyle = isPrimary
              ? `rgba(255, 195, 205, ${0.42 * s.progress})`
              : `rgba(255, 255, 255, ${0.48 * s.progress})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Draw expanding liquid ripples clipped strictly inside capsule geometry
      if (ripples.length > 0) {
        anyVisualActive = true;
        ctx.save();
        ctx.beginPath();
        const rCap = hh;
        ctx.moveTo(PAD + rCap, PAD);
        ctx.lineTo(PAD + width - rCap, PAD);
        ctx.arc(PAD + width - rCap, PAD + rCap, rCap, -Math.PI / 2, Math.PI / 2);
        ctx.lineTo(PAD + rCap, PAD + height);
        ctx.arc(PAD + rCap, PAD + rCap, rCap, Math.PI / 2, -Math.PI / 2);
        ctx.closePath();
        ctx.clip();

        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.age += dt;
          if (rp.age >= rp.maxAge) {
            ripples.splice(i, 1);
            continue;
          }
          const t = rp.age / rp.maxAge;
          const ease = 1 - Math.pow(1 - t, 3);
          const radius = 8 + ease * Math.max(width * 0.85, 110);
          const alpha = (1 - t) * (1 - t) * 0.72 * rp.amp;
          const rx = PAD + rp.x;
          const ry = PAD + rp.y;

          const rGrad = ctx.createRadialGradient(
            rx,
            ry,
            Math.max(0, radius - 14),
            rx,
            ry,
            radius + 4
          );
          rGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          rGrad.addColorStop(
            0.6,
            isPrimary
              ? `rgba(255, 70, 95, ${alpha * 0.85})`
              : `rgba(225, 235, 255, ${alpha * 0.7})`
          );
          rGrad.addColorStop(0.85, `rgba(255, 255, 255, ${alpha})`);
          rGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

          ctx.fillStyle = rGrad;
          ctx.beginPath();
          ctx.arc(rx, ry, radius + 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      const settled =
        !anyVisualActive &&
        !state.mousePresent &&
        Math.abs(state.lift) < 0.005 &&
        Math.abs(state.press) < 0.005 &&
        Math.abs(state.magX) < 0.05 &&
        Math.abs(state.magY) < 0.05 &&
        Math.abs(state.tiltX) < 0.05 &&
        Math.abs(state.tiltY) < 0.05;

      if (settled) {
        el.style.transform = '';
        running = false;
        ctx.clearRect(0, 0, width + PAD * 2, height + PAD * 2);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      if (!isVisible) return;
      const rect = el.getBoundingClientRect();
      const pad = 115;
      const insideBounds =
        e.clientX >= rect.left - pad &&
        e.clientX <= rect.right + pad &&
        e.clientY >= rect.top - pad &&
        e.clientY <= rect.bottom + pad;

      if (insideBounds) {
        state.mousePresent = true;
        state.mx = e.clientX - rect.left;
        state.my = e.clientY - rect.top;
        startLoop();
      } else if (state.mousePresent) {
        state.mousePresent = false;
        startLoop();
      }
    };

    const onPointerLeaveWindow = () => {
      state.mousePresent = false;
      state.down = false;
      state.pressTarget = 0;
      startLoop();
    };

    const onPointerDown = (e) => {
      const rect = el.getBoundingClientRect();
      state.down = true;
      state.pressTarget = 1;
      state.mx = e.clientX - rect.left;
      state.my = e.clientY - rect.top;
      spawnRipple(state.mx, state.my, 0.75);
    };

    const onPointerUpGlobal = (e) => {
      if (state.down) {
        state.down = false;
        state.pressTarget = 0;
        const rect = el.getBoundingClientRect();
        spawnRipple(e.clientX - rect.left, e.clientY - rect.top, 1.15);
      }
    };

    const onKeyDown = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
        state.pressTarget = 1;
        spawnRipple(width * 0.5, height * 0.5, 0.9);
      }
    };

    const onKeyUp = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        state.pressTarget = 0;
        spawnRipple(width * 0.5, height * 0.5, 1.1);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUpGlobal, { passive: true });
    window.addEventListener('blur', onPointerLeaveWindow);
    document.documentElement.addEventListener('pointerleave', onPointerLeaveWindow);
    el.addEventListener('pointerdown', onPointerDown, { passive: true });
    el.addEventListener('keydown', onKeyDown);
    el.addEventListener('keyup', onKeyUp);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUpGlobal);
      window.removeEventListener('blur', onPointerLeaveWindow);
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeaveWindow
      );
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('keydown', onKeyDown);
      el.removeEventListener('keyup', onKeyUp);
      el.style.transform = '';
    };
  }, [variant, disabled]);

  const baseClasses =
    variant === 'primary'
      ? 'liquid-btn liquid-btn-primary text-white'
      : 'liquid-btn liquid-btn-secondary text-slate-100 hover:text-white';

  const sharedClassName = `${baseClasses} relative inline-flex items-center justify-center gap-2.5 rounded-full font-bold uppercase tracking-wider select-none overflow-visible cursor-pointer whitespace-nowrap shrink-0 will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1238] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050507] disabled:opacity-40 disabled:pointer-events-none ${className}`;

  const innerContent = (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
      />
      <span aria-hidden="true" className="liquid-btn-sheen" />
      <span className="relative z-10 inline-flex items-center gap-2.5">
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={btnRef}
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        aria-label={ariaLabel}
        className={sharedClassName}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={sharedClassName}
    >
      {innerContent}
    </button>
  );
}
