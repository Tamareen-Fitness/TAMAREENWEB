import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import Logo from '../Logo';
import StoreBadges from '../StoreBadges';
import { detectStore, APP_STORE_URL, PLAY_STORE_URL } from '../../config/links';
import { BookButton, BookState, rectButton } from './BookButton';

/** Opens the same screen in the installed app via the tamareen:// scheme. */
export const appLink = (path: string) => `tamareen://${path.replace(/^\/+/, '')}`;

/** Sheet that explains booking happens in the app: get it, or open this screen in it. */
export const AppSheet: React.FC<{ path: string; title: string; onClose: () => void }> = ({ path, title, onClose }) => {
  const store = detectStore();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  // Drawn at the top of the page (not inside the side box), so nothing on the page can sit over it.
  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/60" aria-label="Close" onClick={onClose} />
      <div className="relative w-full sm:max-w-md bg-app-card rounded-t-[28px] sm:rounded-[28px] px-6 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] font-outfit text-white">
        <button onClick={onClose} className="absolute right-4 top-4 w-9 h-9 rounded-full bg-white/10 flex items-center justify-center" aria-label="Close">
          <X className="w-5 h-5" />
        </button>
        <div className="w-14 h-14 rounded-2xl bg-black flex items-center justify-center mb-4">
          <Logo variant="icon" className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold mb-1">{title}</h2>
        <p className="text-app-muted mb-6">
          Booking happens in the Tamareen app. Download it free, sign in with your phone number and this {path.startsWith('gym') ? 'studio' : 'class'} opens right there.
        </p>
        {store ? (
          <div className="space-y-3">
            <a href={store} className={`${rectButton('bar')} w-full`}>Get the app</a>
            <a href={appLink(path)} className={`${rectButton('bar', 'full')} w-full`}>I have the app · Open it</a>
          </div>
        ) : (
          <StoreBadges align="center" />
        )}
      </div>
    </div>,
    document.body,
  );
};

/**
 * The app's class bottom bar (Screens/ClassDetails bookBar): credits with low spots in red,
 * a grey line under it, and the white Book pill. Booking itself happens in the app.
 */
/** Computers only: small store links at the bottom of the side box. */
export const SideStoreLinks: React.FC = () => (
  <div className="hidden lg:block border-t border-white/[0.08] pt-5">
    <p className="mb-3 text-[13px] text-white/55">Booking happens in the free Tamareen app</p>
    <div className="grid grid-cols-2 gap-2">
      <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center rounded-xl border border-white/15 bg-black text-[14px] font-semibold text-white transition-colors hover:border-app-lime">App Store</a>
      <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center rounded-xl border border-white/15 bg-black text-[14px] font-semibold text-white transition-colors hover:border-app-lime">Google Play</a>
    </div>
  </div>
);

/** A fact line in the side box: label on the left, value on the right. */
export const SideFact: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex items-baseline justify-between gap-4 border-t border-white/[0.08] py-3 text-[15px]">
    <span className="text-white/55">{label}</span>
    <span className="text-right font-medium text-white">{children}</span>
  </div>
);

export const BookBar: React.FC<{
  path: string;
  primary: string;
  spots?: string;
  secondary?: string;
  state?: BookState;
  label?: string;
  sheetTitle?: string;
  /** Computers only: extra facts shown in the side box under the button. */
  children?: React.ReactNode;
}> = ({ path, primary, spots, secondary, state = 'open', label, sheetTitle = 'Book in the app', children }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="fixed bottom-0 inset-x-0 z-[80] bg-[#242424] border-t border-white/[0.08] rounded-tl-[34px] pb-[env(safe-area-inset-bottom)] font-outfit lg:static lg:rounded-[28px] lg:border lg:pb-0">
        <div className="max-w-2xl mx-auto px-5 py-3.5 flex items-center gap-3.5 lg:p-6 lg:flex-col lg:items-stretch lg:gap-5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-white text-[20px] font-semibold leading-tight truncate lg:text-[26px]">{primary}</span>
              {spots && <span className="text-[#FF8F90] text-[14px] font-medium whitespace-nowrap">{spots}</span>}
            </div>
            {secondary && <div className="text-white/[0.62] text-[14px] mt-[3px] truncate">{secondary}</div>}
          </div>
          <BookButton size="bar" state={state} label={label} onClick={() => setOpen(true)} />
          {children && <div className="hidden lg:block">{children}</div>}
          <SideStoreLinks />
        </div>
      </div>
      {open && <AppSheet path={path} title={sheetTitle} onClose={() => setOpen(false)} />}
    </>
  );
};

/** Card near the end of a page, with both store badges. */
export const GetTheAppCard: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <section id="get-the-app" className="rounded-[28px] bg-app-card p-7 text-center">
    <div className="w-14 h-14 mx-auto rounded-2xl bg-black flex items-center justify-center mb-4">
      <Logo variant="icon" className="w-8 h-8" />
    </div>
    <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
    <p className="text-app-muted max-w-md mx-auto mb-6">{text}</p>
    <StoreBadges align="center" />
  </section>
);
