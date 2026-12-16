import React, { useEffect, useState } from 'react';
import { ChevronLeft, Share } from 'lucide-react';
import Logo from '../Logo';
import { NotFoundError, sized, retryOriginal } from '../../config/api';
import { rectButton } from './BookButton';
import { detectStore } from '../../config/links';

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

const NAV = [
  { name: 'How it works', href: '/#how' },
  { name: 'Features', href: '/#features' },
  { name: 'Pricing', href: '/#pricing' },
  { name: 'Explore', href: '/explore/' },
  { name: 'FAQ', href: '/#faq' },
];

/** "Download app" goes straight to the right store on phones, else to the homepage's download section. */
const DownloadApp: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [href, setHref] = useState('/#download');
  useEffect(() => { const s = detectStore(); if (s) setHref(s); }, []);
  return <a href={href} className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-xl bg-[#B4E443] px-3.5 text-[15px] font-semibold text-[#121212] ${className}`}><span className="lg:hidden">Get the app</span><span className="hidden lg:inline">Download app</span></a>;
};

/**
 * Frame for the studio and class pages, in What's on's look: the same header and footer,
 * charcoal #1e1e1f, Anton headlines. On phones the header keeps an Explore button.
 * `bar` is the booking bar (sticky at the bottom on phones, a box beside the page on computers).
 */
export const WebShell: React.FC<{ children: React.ReactNode; bar?: React.ReactNode; header?: boolean }> = ({ children, bar }) => {
  useOutfitFont();
  return (
    <div className="tonight min-h-screen font-outfit selection:bg-[#B4E443]/30">
      <a href="#main" className="absolute left-4 -top-16 z-[90] rounded-xl bg-[#B4E443] px-4 py-3 font-semibold text-[#121212] focus:top-3">Skip to content</a>
      <header className="sticky top-0 z-[70] border-b border-[#2c2c2e] bg-[rgba(18,18,18,0.94)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-4 lg:h-[76px] lg:px-8">
          <a href="/" aria-label="Tamareen home" className="flex min-h-[44px] items-center">
            <img src="/brand/tamareen-logo.svg" alt="" width={148} height={20} className="h-[18px] w-auto lg:h-6" />
          </a>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-1.5">
              {NAV.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="inline-flex min-h-[44px] items-center rounded-[10px] px-3 text-[16px] text-[#c2c2be] hover:text-white">{l.name}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2.5">
            <a href="/explore/" className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-xl border border-[#8e8e91] px-3.5 text-[15px] font-semibold text-white lg:hidden">Explore</a>
            <a href="/partners/" className="hidden min-h-[44px] items-center rounded-xl border border-[#8e8e91] px-[18px] text-[15px] font-semibold text-white lg:inline-flex">Partner with us</a>
            <DownloadApp className="lg:px-[18px]" />
          </div>
        </div>
      </header>
      <main
        id="main"
        className={`mx-auto max-w-2xl pb-10 lg:max-w-[1240px] lg:px-8 ${
          bar ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12 lg:pt-8' : ''
        }`}
      >
        <div className="min-w-0">{children}</div>
        {bar && <aside className="lg:sticky lg:top-28 lg:self-start">{bar}</aside>}
      </main>
      <footer className="mt-16 border-t border-[#2a2a2c] bg-[#121212] pb-32 text-[15px] text-[#c2c2be] lg:pb-0">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 py-7 lg:px-8">
          <div className="flex flex-wrap items-center gap-5">
            <a href="/" aria-label="Tamareen home" className="inline-flex min-h-[44px] items-center">
              <img src="/brand/tamareen-logo.svg" alt="" width={133} height={18} className="h-[18px] w-auto" />
            </a>
            <p>© {new Date().getFullYear()} Tamareen, a JECG Ventures SAL product</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-1">
              <li><a href="/explore/" className="inline-flex min-h-[44px] items-center px-2.5 hover:text-white">Explore</a></li>
              <li><a href="/privacy-policy" className="inline-flex min-h-[44px] items-center px-2.5 hover:text-white">Privacy</a></li>
              <li><a href="/support" className="inline-flex min-h-[44px] items-center px-2.5 hover:text-white">Support</a></li>
              <li><a href="/partners/" className="inline-flex min-h-[44px] items-center px-2.5 hover:text-white">For studios</a></li>
            </ul>
          </nav>
        </div>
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
