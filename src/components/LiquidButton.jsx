import { Children, useEffect, useMemo, useRef, useState } from 'react';
import { mountLiquidCapsuleGL } from '../utils/liquidCapsuleGL';

function extractText(node) {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') {
        return String(child);
      }
      if (child && typeof child === 'object' && child.props?.children) {
        return extractText(child.props.children);
      }
      return '';
    })
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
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
  liquidGL = true,
}) {
  const btnRef = useRef(null);
  const hostRef = useRef(null);
  const glInstanceRef = useRef(null);
  const [glActive, setGlActive] = useState(false);

  const labelText = useMemo(() => extractText(children), [children]);

  useEffect(() => {
    const btn = btnRef.current;
    const host = hostRef.current;
    if (!btn || !host || !liquidGL || disabled) {
      setGlActive(false);
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const instance = mountLiquidCapsuleGL(host, btn, {
      variant,
      label: labelText || ariaLabel || '',
      reducedMotion,
    });

    if (!instance) {
      setGlActive(false);
      return;
    }

    glInstanceRef.current = instance;
    setGlActive(true);

    return () => {
      instance.destroy();
      glInstanceRef.current = null;
      setGlActive(false);
    };
  }, [liquidGL, disabled]);

  useEffect(() => {
    glInstanceRef.current?.setVariant(variant);
  }, [variant, glActive]);

  useEffect(() => {
    if (glActive) {
      glInstanceRef.current?.setLabel(labelText || ariaLabel || '');
    }
  }, [labelText, ariaLabel, glActive]);

  const handleMouseMove = (e) => {
    if (glActive) return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 100);
    const y = Math.round(((e.clientY - rect.top) / Math.max(1, rect.height)) * 100);
    el.style.setProperty('--bx', `${x}%`);
    el.style.setProperty('--by', `${y}%`);
  };

  const fallbackClass =
    variant === 'primary'
      ? 'liquid-btn liquid-btn-primary text-white'
      : 'liquid-btn liquid-btn-secondary text-slate-100 hover:text-white';

  const sharedClassName = `${
    glActive ? 'bg-transparent border-transparent shadow-none' : fallbackClass
  } relative inline-flex items-center justify-center gap-2.5 rounded-full font-bold uppercase tracking-wider select-none cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1238] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050507] disabled:opacity-40 disabled:pointer-events-none ${className}`;

  const innerContent = (
    <>
      <span
        ref={hostRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0"
      />
      {!glActive && <span aria-hidden="true" className="liquid-btn-sheen" />}
      <span
        className={
          glActive
            ? 'invisible pointer-events-none relative z-10 inline-flex items-center gap-2.5'
            : 'relative z-10 inline-flex items-center gap-2.5'
        }
      >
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
        onMouseMove={handleMouseMove}
        aria-label={ariaLabel || labelText}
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
      onMouseMove={handleMouseMove}
      aria-label={ariaLabel || labelText}
      className={sharedClassName}
    >
      {innerContent}
    </button>
  );
}
