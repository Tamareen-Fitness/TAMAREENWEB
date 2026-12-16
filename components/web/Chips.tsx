// The app's chips, copied from tamareen-mobile:
// - TimeChip: Components/Cards/SearchClassCard slotPill and Screens/ClassDetails dateChip.
//   Thin outline; the chosen one is lime with square top-right and bottom-left corners.
// - DayChip: Screens/Home dayChip ("Today", "Tomorrow", "Sun 13"); lime fill when selected.
import React from 'react';

const LIME = '#BCE851';

type TimeChipState = 'normal' | 'chosen' | 'muted' | 'more';

export const TimeChip: React.FC<{
  label: string;
  state?: TimeChipState;
  size?: 'card' | 'details';
  href?: string;
  onClick?: () => void;
}> = ({ label, state = 'normal', size = 'details', href, onClick }) => {
  const box = size === 'card' ? 'px-2 py-1 text-[12px] font-medium' : 'px-[11px] py-[5px] text-[13px]';
  const look: Record<TimeChipState, string> = {
    normal: `border-white/25 ${size === 'card' ? 'text-[#A3A3A0]' : 'text-white/75'}`,
    chosen: 'border-[#BCE851] text-[#BCE851] font-medium rounded-tr-none rounded-bl-none',
    muted: 'border-white/[0.12] bg-white/5 text-white/45 font-medium',
    more: 'border-white/25 text-white font-medium',
  };
  const cls = `inline-flex shrink-0 items-center whitespace-nowrap rounded-lg border leading-tight ${box} ${look[state]}`;
  if (href) {
    // A real link (open in a new tab, search engines), but a plain click is handled in the page.
    const click = onClick
      ? (e: React.MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onClick();
      }
      : undefined;
    return <a href={href} onClick={click} className={cls} aria-current={state === 'chosen' ? 'true' : undefined}>{label}</a>;
  }
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{label}</button>;
  return <span className={cls}>{label}</span>;
};

export const DayChip: React.FC<{ label: string; selected?: boolean; onClick?: () => void }> = ({ label, selected, onClick }) => (
  <button
    type="button"
    role="tab"
    aria-selected={!!selected}
    onClick={onClick}
    className={`shrink-0 whitespace-nowrap rounded-[10px] px-3.5 py-2 text-[13px] leading-tight ${
      selected ? 'bg-[#BCE851] text-[#141414] font-semibold' : 'bg-[#3B3B3B] text-[#F5F5F3] font-medium'
    }`}
  >
    {label}
  </button>
);

/** Horizontal chip row that scrolls edge to edge, like the app's. */
export const ChipRow: React.FC<{ children: React.ReactNode; role?: string; className?: string }> = ({ children, role, className = '' }) => (
  <div role={role} className={`flex gap-2 overflow-x-auto -mx-6 px-6 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible lg:!mx-0 lg:!px-0 ${className}`}>{children}</div>
);

export { LIME };
