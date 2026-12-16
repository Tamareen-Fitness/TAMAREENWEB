import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  getClassDetails, getStudio, classIdFromCode, classTitle, classImage, formatShortDay, formatTime, whenChip,
  creditsLabel, isUpcoming, freeCancelLabel, placeLine, Studio, ClassDetails,
} from '../../config/api';
import { classSharePath } from '../../share/routes.mjs';
import { WebShell, PhotoButtons, useLoad, LoadingBlock, MessageBlock, Photo, dots } from '../../components/web/WebShell';
import { BookBar, GetTheAppCard } from '../../components/web/GetTheApp';
import { TimeChip, ChipRow } from '../../components/web/Chips';

const ClassPage: React.FC<{ id?: string; code?: string }> = ({ id: givenId, code }) => {
  const res = useLoad(async () => {
    // tamareen.app/c/<code>: find the class's long id first.
    const id = givenId || (code ? await classIdFromCode(code) : '');
    const details = await getClassDetails(id);
    const gymId = details.class.gymId || details.class.host?.uuid;
    const studio = gymId ? await getStudio(gymId).catch(() => null) : null;
    return { details, studio, id };
  }, [givenId, code]);

  const title = res.state === 'ready' ? classTitle(res.data.details.class) : null;
  useEffect(() => {
    if (title) document.title = `${title} | Tamareen`;
  }, [title]);

  if (res.state === 'loading') return <WebShell header={false}><LoadingBlock /></WebShell>;
  if (res.state === 'missing') {
    return <WebShell><MessageBlock title="This class isn't available" text="It may have been removed or isn't published yet." /></WebShell>;
  }
  if (res.state === 'error') {
    return <WebShell><MessageBlock title="Couldn't load this class" text="Please check your connection and try again." /></WebShell>;
  }
  return <ClassView details={res.data.details} studio={res.data.studio} path={`class/${encodeURIComponent(res.data.id)}`} />;
};

const ClassView: React.FC<{ details: ClassDetails; studio: Studio | null; path: string }> = ({ details, studio, path }) => {
  const c = details.class;
  const name = classTitle(c);
  const isEvent = !!c.isEvent;
  const kind = isEvent ? 'event' : 'class';
  const upcoming = isUpcoming(c);
  const studioName = studio?.name || c.host?.name || null;
  const studioId = studio?.uuid || c.gymId || c.host?.uuid;
  const studioHref = studioId ? `/gym/${encodeURIComponent(studioId)}` : '/explore/';
  const area = placeLine(studio?.area || c.host?.area, studio?.location || c.location);
  const hostedBy = isEvent && !!(studio?.hostOnly ?? c.host?.hostOnly);
  const seatsLeft = Number(details.seatsLeft ?? c.seatsLeft ?? 0);
  const dates = [c, ...(details.schedules || []).filter((s) => s.uuid !== c.uuid && isUpcoming(s))]
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  // Like the app: two dates (the chosen one always among them), then "+ more Sessions".
  const [showAll, setShowAll] = useState(false);
  const chosenIndex = dates.findIndex((s) => s.uuid === c.uuid);
  const chipDates = showAll || dates.length <= 3
    ? dates
    : chosenIndex >= 2 ? [dates[0], dates[chosenIndex]] : dates.slice(0, 2);
  const moreDates = dates.length - chipDates.length;
  const mapUrl = studio?.latitude != null && studio?.longitude != null
    ? `https://www.google.com/maps/search/?api=1&query=${studio.latitude},${studio.longitude}`
    : null;

  // Bottom bar like the app: free-cancel line (else day and time), low spots in red under 3.
  const cancelLine = freeCancelLabel(c.startTime, Number(studio?.cancellationGracePeriodHours ?? 0));
  const bar = upcoming ? (
    <BookBar
      path={path}
      primary={creditsLabel(c.credits)}
      spots={!details.isFull && seatsLeft > 0 && seatsLeft < 3 ? `${seatsLeft} ${seatsLeft === 1 ? 'spot' : 'spots'} left` : undefined}
      secondary={cancelLine || `${formatShortDay(c.startTime)} · ${formatTime(c.startTime)}`}
      state={details.isFull ? 'full' : 'open'}
      sheetTitle={`Book ${name}`}
    />
  ) : undefined;

  return (
    <WebShell header={false} bar={bar}>
      <div className="relative">
        <Photo src={classImage(c)} alt={name} className={`w-full rounded-br-[56px] ${isEvent ? 'aspect-[4/5]' : 'aspect-[5/4]'}`} />
        <PhotoButtons backHref={studioHref} backLabel={studioName ? `Back to ${studioName}` : 'Back'} sharePath={classSharePath(c.uuid)} shareTitle={name} />
      </div>

      <div className="px-6">
        <div className="mt-7">
          {isEvent && <div className="text-app-lime font-semibold mb-1">Event</div>}
          <h1 className="text-[34px] font-bold tracking-[-0.03em] leading-tight">{name}</h1>
          {studioName && (
            <p className="mt-1 text-xl text-app-muted">
              {hostedBy ? 'Hosted by ' : ''}<a href={studioHref} className="hover:text-white">{studioName}</a>
              {area ? ` · ${area}` : ''}
            </p>
          )}
          <p className="mt-3 text-xl font-medium">
            {dots(c.durationMinutes ? `${c.durationMinutes} min` : null, creditsLabel(c.credits))}
          </p>
          {upcoming && (
            <p className="mt-1 text-app-muted">
              {details.isFull ? 'Full · join the waitlist in the app' : seatsLeft > 0 ? `${seatsLeft} spot${seatsLeft === 1 ? '' : 's'} left` : ''}
            </p>
          )}
        </div>

        {!upcoming && (
          <div className="mt-6 rounded-2xl bg-app-card p-4 text-app-muted">
            This {kind} has already taken place.{studioId ? <> <a href={studioHref} className="text-app-lime">See what's next at {studioName || 'the studio'}</a>.</> : null}
          </div>
        )}

        {upcoming && dates.length > 0 && (
          <section className="mt-8">
            <h2 className="text-lg text-app-muted mb-3">Dates</h2>
            <ChipRow>
              {chipDates.map((s) => (
                <TimeChip
                  key={s.uuid}
                  href={`/class/${encodeURIComponent(s.uuid)}`}
                  state={s.uuid === c.uuid ? 'chosen' : s.isFull ? 'muted' : 'normal'}
                  label={whenChip(s.startTime)}
                />
              ))}
              {moreDates > 0 && <TimeChip state="more" label="+ more Sessions" onClick={() => setShowAll(true)} />}
            </ChipRow>
          </section>
        )}

        {c.description && (
          <section className="mt-8">
            <h2 className="text-lg text-app-muted mb-2">About this {kind}</h2>
            <p className="text-white/90 text-lg leading-relaxed whitespace-pre-line">{c.description}</p>
          </section>
        )}

        {(area || mapUrl) && (
          <a
            href={mapUrl || studioHref}
            target={mapUrl ? '_blank' : undefined}
            rel={mapUrl ? 'noopener noreferrer' : undefined}
            className="mt-8 flex items-center gap-3 rounded-[28px] bg-app-card p-4"
          >
            <span className="w-11 h-11 rounded-full bg-app-lime/15 text-app-lime flex items-center justify-center shrink-0"><MapPin className="w-5 h-5" /></span>
            <span className="min-w-0">
              <span className="block font-semibold truncate">{studioName || 'Location'}</span>
              <span className="block text-app-muted truncate">{mapUrl ? `${area || 'Open in Maps'} · Directions` : area}</span>
            </span>
          </a>
        )}

        <div className="mt-8">
          <GetTheAppCard
            title={upcoming ? 'Book your spot in the app' : 'Find your next class'}
            text="Download Tamareen, sign in with your phone number and book with credits. One wallet for studios across Beirut."
          />
        </div>
      </div>
    </WebShell>
  );
};

export default ClassPage;
