import React, { useEffect, useRef, useState } from 'react';

/** Calls back once when the element scrolls into view. */
const useInView = (ref: React.RefObject<Element | null>, onIn: () => void) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') { onIn(); return; }
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { onIn(); io.disconnect(); } },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

type RevealProps = {
  as?: React.ElementType;
  dir?: 'up' | 'left' | 'right' | 'scale' | 'skew';
  delay?: number;
  className?: string;
  children?: React.ReactNode;
} & Record<string, unknown>;

/**
 * Slides its content in when it scrolls into view. Without JS, or with reduced motion,
 * the content simply shows (the hidden state only applies under html.motion).
 */
export const Reveal: React.FC<RevealProps> = ({ as: Tag = 'div', dir = 'up', delay = 0, className = '', children, ...rest }) => {
  const ref = useRef<HTMLElement>(null);
  // Kept in React state (not only added to the element), so a re-render with a new
  // className - e.g. an FAQ card opening - doesn't wipe it and hide the card again.
  const [shown, setShown] = useState(false);
  useInView(ref, () => { ref.current?.classList.add('is-in'); setShown(true); });
  return (
    <Tag ref={ref} data-dir={dir} className={`reveal ${shown ? 'is-in ' : ''}${className}`} style={{ '--d': `${delay}ms` } as React.CSSProperties} {...rest}>
      {children}
    </Tag>
  );
};

/** Counts up to `to` when it scrolls into view. Renders the final number on the server. */
export const CountUp: React.FC<{ to: number; duration?: number; className?: string }> = ({ to, duration = 1400, className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  const started = useRef(false);
  useEffect(() => {
    if (document.documentElement.classList.contains('motion')) setN(0);
  }, []);
  useInView(ref, () => {
    if (started.current || !document.documentElement.classList.contains('motion')) return;
    started.current = true;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  return <span ref={ref} className={`tabular-nums ${className}`}>{n}</span>;
};
