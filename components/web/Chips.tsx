// The app's chips, the same everywhere (tamareen-mobile):
// - TimeChip, DayChip: Components/SessionChip. Thin outline, never filled; the chosen one is
//   lime with square top-right and bottom-left corners; a full one has a dashed edge.
// - TypeChip: Components/InterestChip. Soft grey, no edge.
// - LadiesOnlyPill: Screens/ClassDetails ladiesOnlyPill (class pages; lists use lime text).
import React from 'react';

type TimeChipState = 'normal' | 'chosen' | 'full' | 'none' | 'more';

const SIZE = { card: 'h-8 px-3 text-[13px]', small: 'h-[30px] px-[11px] text-[12.5px]' };
const LOOK: Record<TimeChipState, string> = {
  normal: 'border border-[#47464A] text-[#CFCFCB]',
  chosen: 'border-[1.5px] border-[#B4E443] text-[#B4E443] font-medium rounded-tr-none rounded-bl-none',
  full: 'border border-dashed border-[#47464A] text-white/45',
  none: 'border border-[#47464A] text-white/45',
  more: 'border border-[#47464A] text-white font-medium',
};
// The invisible edge keeps the tap area 44px tall around a 30px chip.
const TAP = "relative after:absolute after:-inset-x-1 after:-inset-y-[8px] after:content-['']";
const chipClass = (state: TimeChipState, size: keyof typeof SIZE) =>
  `inline-flex shrink-0 items-center whitespace-nowrap rounded-lg leading-none ${SIZE[size]} ${LOOK[state]}`;

export const TimeChip: React.FC<{
  label: string;
  state?: TimeChipState;
  size?: 'card' | 'small';
  href?: string;
  onClick?: () => void;
}> = ({ label, state = 'normal', size = 'small', href, onClick }) => {
  const cls = chipClass(state as TimeChipState, size as keyof typeof SIZE);
  const text = state === 'full' ? `${label} · Full` : label;
  if (href) {
    // A real link (open in a new tab, search engines), but a plain click is handled in the page.
    const click = onClick
      ? (e: React.MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onClick();
      }
      : undefined;
    return <a href={href} onClick={click} className={`${cls} ${TAP}`} aria-current={state === 'chosen' ? 'true' : undefined}>{text}</a>;
  }
  if (onClick) return <button type="button" onClick={onClick} className={`${cls} ${TAP}`}>{text}</button>;
  return <span className={cls}>{text}</span>;
};

/** A day to pick ("Today", "Tomorrow", "Sun 27"); greyed when it has no classes. */
export const DayChip: React.FC<{ label: string; count: number; selected?: boolean; onClick: () => void }> = ({ label, count, selected, onClick }) => (
  <button
    type="button"
    aria-pressed={!!selected}
    aria-label={`${label}, ${count ? `${count} ${count === 1 ? 'class' : 'classes'}` : 'no classes'}`}
    onClick={onClick}
    className={`${chipClass(selected ? 'chosen' : count ? 'normal' : 'none', 'small')} ${TAP}`}
  >
    {label}
  </button>
);

/** A class type, or another page to open. */
export const TypeChip: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} className="inline-flex items-center rounded-[10px] bg-white/[0.12] px-3 py-[9px] text-[14px] font-medium text-white hover:bg-white/[0.18]">{children}</a>
);

export const LadiesOnlyPill: React.FC = () => (
  <span className="mt-2.5 inline-flex rounded-full border border-[#BCE851] px-3 py-[5px] text-[13px] font-semibold leading-tight text-[#BCE851]">Ladies only</span>
);

/** Horizontal chip row that scrolls edge to edge, like the app's. */
export const ChipRow: React.FC<{ children: React.ReactNode; role?: string; className?: string }> = ({ children, role, className = '' }) => (
  <div role={role} className={`flex gap-2 overflow-x-auto -mx-6 px-6 py-2 -my-2 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible lg:!mx-0 lg:!px-0 ${className}`}>{children}</div>
);
