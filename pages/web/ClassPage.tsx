// Class / event page, laid out like the app's class screen (Screens/ClassDetails):
// photos, name, "Studio · Area", "60 min · Beginner · 8 credits", Dates, Location,
// About, At the studio, Cancellation, Studio row, Similar classes, and the Book bar.
import React, { useEffect, useState } from 'react';
import {
  getClassDetails, getStudio, classIdFromCode, getAmenities, getSimilarClasses, classTitle, classImage, studioImage,
  photoList, formatShortDay, formatTime, whenChip, creditsLabel, levelLabel, isUpcoming, freeCancelLabel,
  openLabel, Studio, ClassDetails, ClassItem, Amenity,
} from '../../config/api';
import { classSharePath } from '../../share/routes.mjs';
import { weeklyPath } from '../../share/weekly.mjs';
import { WebShell, useLoad, LoadingBlock, MessageBlock, dots } from '../../components/web/WebShell';
import { BookBar, SideFact } from '../../components/web/GetTheApp';
import { TimeChip, ChipRow } from '../../components/web/Chips';
import ClassRow from '../../components/web/ClassRow';
import { amenityNames } from './StudioPage';
import {
  PhotoHeader, PageSheet, PageTitle, Eyebrow, PlaceLine, SectionLabel, ReadMore, MapCard, AmenityGrid,
  ListRow, SideScroll, ReportLine,
} from '../../components/web/AppPage';

const ClassPage: React.FC<{ id?: string; code?: string }> = ({ id: givenId, code }) => {
  const res = useLoad(async () => {
    // tamareen.app/c/<code>: find the class's long id first.
    const id = givenId || (code ? await classIdFromCode(code) : '');
    const details = await getClassDetails(id);
    const gymId = details.class.gymId || details.class.host?.uuid;
    const [studio, amenities, similar] = await Promise.all([
      gymId ? getStudio(gymId).catch(() => null) : Promise.resolve(null),
      getAmenities().catch(() => [] as Amenity[]),
      getSimilarClasses(id).catch(() => [] as ClassItem[]),
    ]);
    return { details, studio, amenities, similar, id };
  }, [givenId, code]);

  // Another date of the same class: switch in place (no new page, no "Loading"), using
  // what this page already knows, then fill in that date's own spots in the background.
  const [picked, setPicked] = useState<{ id: string; details: ClassDetails } | null>(null);
  const pickDate = (s: ClassItem, push = true) => {
    if (res.state !== 'ready') return;
    const base = picked?.details || res.data.details;
    const quick: ClassDetails = {
      ...base,
      class: { ...base.class, uuid: s.uuid, startTime: s.startTime, endTime: s.endTime, credits: s.credits ?? base.class.credits },
      seatsLeft: Number(s.seatsLeft ?? base.seatsLeft ?? 0),
      isFull: !!s.isFull,
    };
    setPicked({ id: s.uuid, details: quick });
    if (push) window.history.pushState({ classId: s.uuid }, '', `/class/${encodeURIComponent(s.uuid)}`);
    getClassDetails(s.uuid)
      .then((d) => setPicked((cur) => (cur?.id === s.uuid ? { id: s.uuid, details: { ...d, schedules: d.schedules?.length ? d.schedules : base.schedules } } : cur)))
      .catch(() => { /* keep the quick version */ });
  };
  useEffect(() => {
    // Back and forward between dates stay in the page too.
    const onPop = () => {
      if (res.state !== 'ready') return;
      const m = window.location.pathname.match(/^\/class\/([^/]+)/);
      const want = m ? decodeURIComponent(m[1]) : '';
      if (!want || want === res.data.id) { setPicked(null); return; }
      const all = [res.data.details.class, ...(res.data.details.schedules || [])];
      const s = all.find((x) => x.uuid === want);
      if (s) pickDate(s, false); else window.location.reload();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  });

  const title = res.state === 'ready' ? classTitle((picked?.details || res.data.details).class) : null;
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
  const { id: firstId, ...data } = res.data;
  const shownId = picked?.id || firstId;
  // The app only knows /class/<id>, so "Open it" uses the long id.
  return <ClassView {...data} details={picked?.details || data.details} path={`class/${encodeURIComponent(shownId)}`} onPickDate={pickDate} />;
};

/** The app's cancellation wording (Screens/ClassDetails). */
const cancelText = (hours: number) =>
  hours > 0
    ? `Free up to ${hours} hour${hours === 1 ? '' : 's'} before. After that, or if you miss it, the credits are used.`
    : 'Free until the class starts. If you miss it, the credits are used.';

const ClassView: React.FC<{
  details: ClassDetails; studio: Studio | null; amenities: Amenity[]; similar: ClassItem[]; path: string;
  onPickDate?: (s: ClassItem) => void;
}> = ({ details, studio, amenities, similar, path, onPickDate }) => {
  const c = details.class;
  const name = classTitle(c);
  const isEvent = !!c.isEvent;
  const kind = isEvent ? 'event' : 'class';
  const upcoming = isUpcoming(c);
  const studioName = studio?.name || c.host?.name || null;
  const studioId = studio?.uuid || c.gymId || c.host?.uuid;
  const studioHref = studioId ? `/gym/${encodeURIComponent(studioId)}` : '/explore/';
  const area = studio?.area || c.host?.area || '';
  const hosted = !!(studio?.hostOnly ?? c.host?.hostOnly);
  const seatsLeft = Number(details.seatsLeft ?? c.seatsLeft ?? 0);
  const graceHours = Number(studio?.cancellationGracePeriodHours ?? 0);
  const level = levelLabel(c.level);
  const names = amenityNames(studio, amenities);
  const others = similar.filter((s) => s.uuid !== c.uuid && isUpcoming(s));
  const hasMap = studio?.latitude != null && studio?.longitude != null;
  // Regular classes have a lasting page with all their dates (/<studio>/<class>).
  const weekly = weeklyPath(studio, c);

  const dates = [c, ...(details.schedules || []).filter((s) => s.uuid !== c.uuid && isUpcoming(s))]
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  // Like the app: two dates (the chosen one always among them), then "+N".
  const [showAll, setShowAll] = useState(false);
  const chosenIndex = dates.findIndex((s) => s.uuid === c.uuid);
  const chipDates = showAll || dates.length <= 3
    ? dates
    : chosenIndex >= 2 ? [dates[0], dates[chosenIndex]] : dates.slice(0, 2);
  const moreDates = dates.length - chipDates.length;

  // The app's bottom bar: credits, low spots in red under 3, free-cancel line (else day and time).
  const bar = upcoming ? (
    <BookBar
      path={path}
      primary={creditsLabel(c.credits)}
      spots={!details.isFull && seatsLeft > 0 && seatsLeft < 3 ? `${seatsLeft} ${seatsLeft === 1 ? 'spot' : 'spots'} left` : undefined}
      secondary={freeCancelLabel(c.startTime, graceHours) || `${formatShortDay(c.startTime)} · ${formatTime(c.startTime)}`}
      state={details.isFull ? 'full' : 'open'}
      sheetTitle={`Book ${name}`}
    >
      <SideFact label="When">{formatShortDay(c.startTime)} · {formatTime(c.startTime)}</SideFact>
      {studioName && <SideFact label={hosted ? 'Hosted by' : 'Studio'}><a href={studioHref} className="hover:text-app-lime">{studioName}</a></SideFact>}
      {c.durationMinutes ? <SideFact label="Length">{c.durationMinutes} min</SideFact> : null}
      {level && <SideFact label="Level">{level}</SideFact>}
      {!details.isFull && seatsLeft > 0 && <SideFact label="Spots left">{seatsLeft}</SideFact>}
      {details.isFull && <SideFact label="Spots">Full · waitlist in the app</SideFact>}
    </BookBar>
  ) : undefined;

  return (
    <WebShell header={false} bar={bar}>
      <PhotoHeader
        photos={photoList(c.images, classImage(c))}
        alt={name}
        ratio="class"
        backHref={studioHref}
        backLabel={studioName ? `Back to ${studioName}` : 'Back'}
        shareTitle={name}
        sharePath={classSharePath(c.uuid)}
      />
      <PageSheet>
        <Eyebrow>{dots(isEvent ? 'Event' : 'Class', c.startTime ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(c.startTime)) : null)}</Eyebrow>
        {/* With the Ladies only tag below, "… - Ladies Only" isn't repeated in the big title. */}
        <PageTitle>{c.womenOnly ? name.replace(/\s*[-–—|(:]*\s*(ladies|women)[\s-]*only\)?\s*$/i, '').trim() || name : name}</PageTitle>
        {(studioName || area) && (
          <PlaceLine>{dots(hosted && studioName ? `Hosted by ${studioName}` : studioName, area)}</PlaceLine>
        )}
        <p className="mt-1.5 text-[16px] font-medium text-white">
          {dots(c.durationMinutes ? `${c.durationMinutes} min` : null, level, creditsLabel(c.credits))}
        </p>
        {c.womenOnly && (
          <span className="mt-3 inline-flex rounded-full bg-[rgba(20,20,20,0.85)] px-3 py-1 text-[13px] font-medium text-white">Ladies only</span>
        )}

        {!upcoming && (
          <div className="mt-6 rounded-[18px] bg-app-card p-4 text-[15px] text-white/70">
            This {kind} has already taken place.{weekly
              ? <> <a href={weekly} className="text-app-lime">See the next dates of {name}</a>.</>
              : studioId ? <> <a href={studioHref} className="text-app-lime">See what's next at {studioName || 'the studio'}</a>.</> : null}
          </div>
        )}

        {upcoming && dates.length > 0 && (
          <>
            <SectionLabel>Dates</SectionLabel>
            <ChipRow className="!-mx-5 !px-5">
              {chipDates.map((s) => (
                <TimeChip
                  key={s.uuid}
                  href={`/class/${encodeURIComponent(s.uuid)}`}
                  onClick={onPickDate && s.uuid !== c.uuid ? () => onPickDate(s) : undefined}
                  state={s.uuid === c.uuid ? 'chosen' : s.isFull ? 'muted' : 'normal'}
                  label={whenChip(s.startTime)}
                />
              ))}
              {moreDates > 0 && <TimeChip state="more" label={`+${moreDates}`} onClick={() => setShowAll(true)} />}
            </ChipRow>
            {weekly && <a href={weekly} className="mt-3 inline-block text-[15px] font-medium text-app-lime hover:underline">All dates of {name}</a>}
          </>
        )}

        {hasMap && (
          <MapCard className="mt-5" lat={Number(studio!.latitude)} lng={Number(studio!.longitude)} area={area || studioName || 'Location'} />
        )}

        {c.description && (
          <>
            <SectionLabel>About</SectionLabel>
            <ReadMore text={c.description} />
          </>
        )}

        {names.length > 0 && (
          <>
            <SectionLabel>At the studio</SectionLabel>
            <AmenityGrid names={names} />
          </>
        )}

        {upcoming && (
          <>
            <SectionLabel>Cancellation</SectionLabel>
            <p className="text-[16px] leading-6 text-white/90">{cancelText(graceHours)}</p>
          </>
        )}

        {studioName && (
          <>
            <SectionLabel>{hosted ? 'Hosted by' : 'Studio'}</SectionLabel>
            <ListRow
              href={studioHref}
              image={studio ? studioImage(studio) : c.host?.imageUrl}
              title={studioName}
              sub={dots(area, studio ? openLabel(studio) : '')}
            />
          </>
        )}

        {others.length > 0 && (
          <>
            <SectionLabel>Similar classes</SectionLabel>
            <SideScroll>
              {others.map((s) => (
                <ClassRow key={s.uuid} c={s} showDay className="w-[300px] shrink-0" />
              ))}
            </SideScroll>
          </>
        )}

        <ReportLine />
      </PageSheet>
    </WebShell>
  );
};

export default ClassPage;
