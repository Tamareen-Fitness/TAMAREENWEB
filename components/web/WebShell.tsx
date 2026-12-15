import React, { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import Logo from '../Logo';
import { NotFoundError } from '../../config/api';
import { rectButton } from './BookButton';

const OUTFIT_HREF = 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap';

/** Loads Outfit, the app's font, only on these pages. */
const useOutfitFont = () => {
  useEffect(() => {
    if (document.querySelector(`link[href="${OUTFIT_HREF}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = OUTFIT_HREF;
    document.head.appendChild(link);
  }, []);
};

/**
 * Frame for the public web pages, styled like the app: charcoal background, Outfit,
 * no site header over full-bleed photos. `bar` is the sticky bottom bar.
 */
export const WebShell: React.FC<{ children: React.ReactNode; bar?: React.ReactNode; header?: boolean }> = ({ children, bar, header = true }) => {
  useOutfitFont();
  return (
    <div className="min-h-screen bg-app-bg font-outfit text-white selection:bg-app-lime/30">
      {header && (
        <header className="sticky top-0 z-[70] bg-app-bg/95 backdrop-blur-xl">
          <div className="max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
            <a href="/" aria-label="Tamareen home"><Logo className="h-5 w-auto" /></a>
            <a href="/explore/" className="text-app-muted hover:text-white font-medium">Explore</a>
          </div>
        </header>
      )}
      <main className="max-w-2xl mx-auto pb-10">{children}</main>
      <footer className="max-w-2xl mx-auto px-6 pb-36 text-sm text-app-grey flex flex-wrap gap-x-5 gap-y-2">
        <a href="/" className="hover:text-white">Tamareen</a>
        <a href="/partners/" className="hover:text-white">For studios</a>
        <a href="/support/" className="hover:text-white">Support</a>
        <a href="/privacy-policy/" className="hover:text-white">Privacy</a>
      </footer>
      {bar}
    </div>
  );
};

/**
 * Day / night photo band with the centred TAMAR≡N wordmark and a rounded 40pt
 * panel below, exactly like the app's login + home header. Used as the Explore
 * page hero so the web entry feels like opening the app.
 */
export const BrandBand: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [night, setNight] = useState(false);
  useEffect(() => {
    const h = new Date().getHours();
    setNight(h < 6 || h >= 18);
  }, []);
  return (
    <div>
      <div className="relative h-[34vh] min-h-[220px] max-h-[320px] w-full">
        <img
          src={night ? '/app/hero-night.jpg' : '/app/hero-day.jpg'}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/15" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-app-bg" />
        <a href="/" aria-label="Tamareen home" className="absolute inset-0 flex items-center justify-center px-6 pb-12">
          <Logo className="animate-brand-settle h-8 sm:h-10 w-auto drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]" />
        </a>
      </div>
      <div className="relative -mt-10 rounded-t-panel bg-app-bg pt-7">{children}</div>
    </div>
  );
};

/** Round translucent back button over a photo, like the app's, plus the logo linking home. */
export const PhotoButtons: React.FC<{ backHref: string; backLabel: string }> = ({ backHref, backLabel }) => (
  <>
    <a href={backHref} aria-label={backLabel} className="absolute left-5 top-5 w-11 h-11 rounded-full bg-black/45 backdrop-blur flex items-center justify-center">
      <ChevronLeft className="w-6 h-6 text-white" />
    </a>
    <a href="/" aria-label="Tamareen home" className="absolute right-5 top-5 h-11 px-4 rounded-full bg-black/45 backdrop-blur flex items-center">
      <Logo className="h-4 w-auto" />
    </a>
  </>
);

type Load<T> = { state: 'loading' } | { state: 'ready'; data: T } | { state: 'missing' } | { state: 'error' };

/** Runs an async loader once; keeps track of loading / not found / error. */
export function useLoad<T>(loader: () => Promise<T>, deps: unknown[]): Load<T> {
  const [res, setRes] = useState<Load<T>>({ state: 'loading' });
  useEffect(() => {
    let alive = true;
    setRes({ state: 'loading' });
    loader()
      .then((data) => alive && setRes({ state: 'ready', data }))
      .catch((e) => alive && setRes({ state: e instanceof NotFoundError ? 'missing' : 'error' }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return res;
}

export const LoadingBlock: React.FC = () => (
  <div className="animate-pulse" aria-label="Loading">
    <div className="aspect-[5/4] rounded-br-[56px] bg-white/5" />
    <div className="px-6 mt-6 space-y-3">
      <div className="h-9 w-2/3 rounded-lg bg-white/5" />
      <div className="h-5 w-1/2 rounded bg-white/5" />
      <div className="h-5 w-1/3 rounded bg-white/5" />
    </div>
  </div>
);

export const MessageBlock: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <div className="text-center py-24 px-6">
    <h1 className="text-2xl font-bold mb-2">{title}</h1>
    <p className="text-app-muted mb-8">{text}</p>
    <a href="/explore/" className={rectButton('bar')}>See what's on</a>
  </div>
);

/** Photo with a plain fallback (logo on dark) when a class or studio has none. */
export const Photo: React.FC<{ src: string | null; alt: string; className?: string }> = ({ src, alt, className = '' }) => {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return <img src={src} alt={alt} onError={() => setBroken(true)} className={`object-cover bg-app-card ${className}`} />;
  }
  return (
    <div className={`bg-app-card flex items-center justify-center ${className}`} role="img" aria-label={alt}>
      <Logo variant="icon" className="w-1/4 max-w-[64px] h-auto opacity-30" />
    </div>
  );
};

/** "a · b · c" with empty parts dropped, like the app's meta lines. */
export const dots = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(' · ');
