// The app's one Book button (tamareen-mobile src/Constants/BookButton.ts):
// a white rectangle (12px corners) with dark text; an outline when the class is full
// ("Waitlist" on cards, "Join waitlist" in bars); dimmed grey when it can't be pressed.
// "card" = small (38px tall), "bar" = large (50px tall).
import React from 'react';

export type BookState = 'open' | 'full' | 'unavailable';

export const bookLabel = (state: BookState, size: 'card' | 'bar') =>
  state === 'unavailable' ? 'Unavailable' : state === 'full' ? (size === 'bar' ? 'Join waitlist' : 'Waitlist') : 'Book';

/** Class names for a white rectangle button, so other buttons (Get the app) can share the look. */
export const rectButton = (size: 'card' | 'bar', state: BookState = 'open') => {
  const box = size === 'bar'
    ? 'h-[50px] min-w-[112px] px-6 text-[17px]'
    : 'h-[38px] min-w-[88px] px-[18px] text-[14px]';
  const look = state === 'unavailable'
    ? 'bg-white/[0.14] border-transparent text-white/55'
    : state === 'full'
      ? 'bg-transparent border-white/70 text-white'
      : 'bg-white border-transparent text-[#111111]';
  return `inline-flex items-center justify-center whitespace-nowrap rounded-[12px] border font-semibold leading-none ${box} ${look}`;
};

export const BookButton: React.FC<{
  state?: BookState;
  size?: 'card' | 'bar';
  label?: string;
  onClick?: () => void;
  asSpan?: boolean; // inside a card that is itself a link
}> = (props) => {
  const { label, onClick, asSpan } = props;
  const state: BookState = props.state ?? 'open';
  const size: 'card' | 'bar' = props.size ?? 'card';
  const text = label ?? bookLabel(state, size);
  const cls = rectButton(size, state);
  if (asSpan) return <span className={cls}>{text}</span>;
  return (
    <button type="button" onClick={onClick} disabled={state === 'unavailable'} className={`${cls} active:opacity-90`}>
      {text}
    </button>
  );
};
