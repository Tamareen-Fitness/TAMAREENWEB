import React from 'react';
import { ClassItem, classTitle, classImage, formatTime, whenChip, creditsLabel, levelLabel } from '../../config/api';
import { Photo, dots } from './WebShell';
import { TimeChip } from './Chips';
import { BookButton } from './BookButton';

/**
 * One class, laid out like the app's SearchClassCard: 84px photo, title, grey meta lines,
 * the time chip with spots left, then credits and a small white Book.
 */
const ClassRow: React.FC<{ c: ClassItem; showDay?: boolean; studio?: string | null; onBook?: () => void; className?: string; rel?: string }> = ({
  c, showDay, studio, onBook, className = '', rel,
}) => {
  const level = levelLabel(c.level);
  const seats = Number(c.seatsLeft ?? 0);
  const studioLine = dots(studio === null ? null : (studio ?? c.host?.name), c.host?.area);
  const spots = c.isFull ? 'Full' : seats > 0 && seats <= 5 ? `${seats} spot${seats === 1 ? '' : 's'} left` : '';
  return (
    <a href={`/class/${encodeURIComponent(c.uuid)}`} rel={rel} className={`block rounded-[18px] bg-[#272628] p-3 ${className}`}>
      <div className="flex gap-3">
        <Photo src={classImage(c)} alt="" size={240} className="w-[84px] h-[84px] rounded-[14px] shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-semibold text-[#F5F5F3] leading-snug truncate mb-0.5">{classTitle(c)}</div>
          <div className="text-[12px] text-[#A3A3A0] truncate">
            {c.isEvent && <span className="text-app-lime font-medium">Event</span>}
            {c.isEvent && c.durationMinutes ? ' · ' : ''}
            {c.durationMinutes ? `${c.durationMinutes} min` : ''}
            {level && (c.isEvent || c.durationMinutes) ? ' · ' : ''}
            {level && <span className="text-app-lime font-medium">{level}</span>}
          </div>
          {studioLine && <div className="text-[12px] text-[#A3A3A0] truncate mt-px">{studioLine}</div>}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <TimeChip size="card" state={c.isFull ? 'muted' : 'chosen'} label={showDay ? whenChip(c.startTime) : formatTime(c.startTime)} />
            {spots && <span className="text-[11px] text-[#A3A3A0]">{spots}</span>}
            {c.womenOnly && <span className="inline-flex items-center rounded-full bg-[rgba(20,20,20,0.85)] px-2.5 py-0.5 text-[11px] font-medium text-white">Ladies only</span>}
          </div>
          <div className="mt-2.5 flex items-center">
            <span className="text-[13px] font-semibold text-[#F5F5F3]">{creditsLabel(c.credits)}</span>
            <span className="ml-auto">
              {onBook ? (
                // The card opens the class; Book opens "Book in the app" instead.
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); onBook(); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBook(); } }}
                >
                  <BookButton asSpan size="card" state={c.isFull ? 'full' : 'open'} />
                </span>
              ) : (
                <BookButton asSpan size="card" state={c.isFull ? 'full' : 'open'} />
              )}
            </span>
          </div>
        </div>
      </div>
    </a>
  );
};

export default ClassRow;
