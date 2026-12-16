import React, { useEffect, useState } from 'react';
import { ChevronLeft, Share } from 'lucide-react';
import Logo from '../Logo';
import { NotFoundError, sized, retryOriginal } from '../../config/api';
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
 * On computers (lg and up) the page widens: the site header always shows, the content
 * sits on the left and the bar becomes a box that stays beside it on the right.
 */
export const WebShell: React.FC<{ children: React.ReactNode; bar?: React.ReactNode; header?: boolean }> = ({ children, bar, header = true }) => {
  useOutfitFont();
  return (
    <div className="min-h-screen bg-app-bg font-outfit text-white selection:bg-app-lime/30">
      <header className={`sticky top-0 z-[70] bg-app-bg/95 backdrop-blur-xl ${header ? '' : 'hidden lg:block'}`}>
        <div className="max-w-2xl lg:max-w-6xl mx-auto px-6 lg:px-8 h-14 lg:h-16 flex items-center justify-between">
          <a href="/" aria-label="Tamareen home"><Logo className="h-5 w-auto" /></a>
          <nav className="flex items-center gap-6">
            <a href="/explore/" className="text-sm text-white/60 hover:text-white font-medium transition-colors">Explore</a>
            <a href="/partners/" className="hidden lg:inline text-sm text-white/60 hover:text-white font-medium transition-colors">For studios</a>
          </nav>
        </div>
      </header>
      <main
        className={`max-w-2xl mx-auto pb-10 lg:max-w-6xl lg:px-8 ${
          bar ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 lg:pt-6' : ''
        }`}
      >
        <div className="min-w-0">{children}</div>
        {bar && <aside className="lg:sticky lg:top-24 lg:self-start">{bar}</aside>}
      </main>
      <footer className="max-w-2xl lg:max-w-6xl mx-auto px-6 lg:px-8 pb-36 lg:pb-12 text-sm text-app-grey flex flex-wrap gap-x-5 gap-y-2">
        <a href="/" className="hover:text-white">Tamareen</a>
        <a href="/partners/" className="hover:text-white">For studios</a>
        <a href="/support/" className="hover:text-white">Support</a>
        <a href="/privacy-policy/" className="hover:text-white">Privacy</a>
      </footer>
    </div>
  );
};

/**
 * Round translucent back button over a photo, like the app's, plus Share and the
 * logo linking home. `sharePath` is the short address (/c/<code> or /<short name>).
 */
export const PhotoButtons: React.FC<{ backHref: string; backLabel: string; sharePath?: string; shareTitle?: string }> = ({
  backHref, backLabel, sharePath, shareTitle,
}) => (
  <>
    <a href={backHref} aria-label={backLabel} className="absolute left-5 top-5 w-11 h-11 rounded-full bg-black/45 backdrop-blur flex items-center justify-center">
      <ChevronLeft className="w-6 h-6 text-white" />
    </a>
    <div className="absolute right-5 top-5 flex items-center gap-2">
      {sharePath && <ShareButton path={sharePath} title={shareTitle || 'Tamareen'} />}
      <a href="/" aria-label="Tamareen home" className="h-11 px-4 rounded-full bg-black/45 backdrop-blur flex items-center">
        <Logo className="h-4 w-auto" />
      </a>
    </div>
  </>
);

/** Shares the short link: the phone's share sheet, or copies it on a computer. */
const ShareButton: React.FC<{ path: string; title: string }> = ({ path, title }) => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);
  const onShare = async () => {
    const url = `https://tamareen.app${path}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* the share sheet was closed */
    }
  };
  return (
    <span className="relative">
      <button type="button" onClick={onShare} aria-label="Share" className="w-11 h-11 rounded-full bg-black/45 backdrop-blur flex items-center justify-center">
        <Share className="w-5 h-5 text-white" />
      </button>
      {copied && (
        <span role="status" className="absolute right-0 top-12 whitespace-nowrap rounded-full bg-black/80 px-3 py-1.5 text-[13px] text-white">Link copied</span>
      )}
    </span>
  );
};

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
export const Photo: React.FC<{ src: string | null; alt: string; className?: string; size?: 240 | 480 | 800 }> = ({ src, alt, className = '', size = 480 }) => {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return (
      <img
        src={sized(src, size) || src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={(e) => { if (!retryOriginal(e.currentTarget)) setBroken(true); }}
        className={`object-cover bg-app-card ${className}`}
      />
    );
  }
  return (
    <div className={`bg-app-card flex items-center justify-center ${className}`} role="img" aria-label={alt}>
      <Logo variant="icon" className="w-1/4 max-w-[64px] h-auto opacity-30" />
    </div>
  );
};

/** "a · b · c" with empty parts dropped, like the app's meta lines. */
export const dots = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(' · ');
