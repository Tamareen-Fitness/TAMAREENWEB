// Studio page, laid out like the app's studio screen (Screens/GymDetails):
// photos, name, "Area · Open", About, Location, At the studio, Similar studios,
// and a "View schedule" bar that opens the app's schedule screen (Screens/GymSchedule).
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  getStudio, getStudioBySlug, listStudioClasses, getAmenities, getSimilarStudios, studioImage, photoList, openLabel,
  dayKey, isUpcoming, longDay, whenChip, formatTime, creditsLabel, levelLabel, classTitle, Studio, ClassItem, Amenity,
} from '../../config/api';
import { studioSharePath } from '../../share/routes.mjs';
import { weeklyPath } from '../../share/weekly.mjs';
import { WebShell, useLoad, LoadingBlock, MessageBlock, dots } from '../../components/web/WebShell';
import { AppSheet, SideFact, SideStoreLinks } from '../../components/web/GetTheApp';
import {
  PhotoHeader, PageSheet, PageTitle, Eyebrow, PlaceLine, SectionLabel, ReadMore, MapCard, AmenityGrid,
  sortAmenities, SideScroll, StudioCard, ReportLine, FixedBar, BarButton,
} from '../../components/web/AppPage';

// Opened as /gym/<id> (what the app shares) or /<short name> (a studio's Instagram bio).
const StudioPage: React.FC<{ id?: string; slug?: string }> = ({ id: givenId, slug }) => {
  const res = useLoad(async () => {
    const id = givenId || (slug ? (await getStudioBySlug(slug)).uuid : '');
    const [studio, classes, amenities, similar] = await Promise.all([
      getStudio(id),
      listStudioClasses(id).catch(() => [] as ClassItem[]),
      getAmenities().catch(() => [] as Amenity[]),
      getSimilarStudios(id).catch(() => [] as Studio[]),
    ]);
    return { studio, classes, amenities, similar };
  }, [givenId, slug]);

  const name = res.state === 'ready' ? res.data.studio.name : null;
  useEffect(() => {
    if (name) document.title = `${name} | Tamareen`;
  }, [name]);

  if (res.state === 'loading') return <WebShell header={false}><LoadingBlock /></WebShell>;
  if (res.state === 'missing') {
    return <WebShell><MessageBlock title="This studio isn't available" text="It may have moved or isn't on Tamareen anymore." /></WebShell>;
  }
  if (res.state === 'error') {
    return <WebShell><MessageBlock title="Couldn't load this studio" text="Please check your connection and try again." /></WebShell>;
  }
  return <StudioView {...res.data} />;
};

/** Amenity ids on the studio → names from the amenity list (older studios hold names). */
export const amenityNames = (studio: Studio | null | undefined, list: Amenity[]) =>
  sortAmenities(
    (studio?.amenities || []).map((a) => {
      const hit = list.find((x) => (x.uuid || x.id) === a || x.name.toLowerCase() === String(a).toLowerCase());
      if (hit) return hit.name;
      return /^[0-9a-f-]{20,}$/i.test(String(a)) ? '' : String(a); // unknown id: leave out
    }),
  );

const StudioView: React.FC<{ studio: Studio; classes: ClassItem[]; amenities: Amenity[]; similar: Studio[] }> = ({
  studio, classes, amenities, similar,
}) => {
  // "#schedule" opens the schedule screen, so the phone's back button closes it.
  const [schedule, setSchedule] = useState(() => typeof window !== 'undefined' && window.location.hash === '#schedule');
  useEffect(() => {
    const onHash = () => setSchedule(window.location.hash === '#schedule');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const openSchedule = () => { window.location.hash = 'schedule'; };
  const closeSchedule = () => {
    if (window.history.length > 1) window.history.back();
    else { window.location.hash = ''; setSchedule(false); }
  };

  if (schedule) return <ScheduleView studio={studio} classes={classes} onBack={closeSchedule} />;

  const place = dots(studio.area || studio.location, openLabel(studio));
  const names = amenityNames(studio, amenities);
  const others = similar.filter((s) => s.uuid !== studio.uuid);
  const hasMap = studio.latitude != null && studio.longitude != null;
  // Computers: the side box shows what's next and how busy the week is.
  const soon = classes.filter(isUpcoming).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  const next = soon[0];
  const weekEnd = Date.now() + 7 * 24 * 3600 * 1000;
  const thisWeek = soon.filter((x) => new Date(x.startTime).getTime() < weekEnd).length;
  // One link per weekly class, to its lasting page (/<studio>/<class>).
  const weekly = [...new Map(soon.map((c) => [weeklyPath(studio, c), String(c.name || c.title || 'Class')] as const)
    .filter(([p]) => !!p) as [string, string][]).entries()];

  return (
    <WebShell header={false} bar={<FixedBar>
          {/* Computers only: the box beside the page says what the button is for. */}
          <div className="hidden lg:block mb-5">
            <div className="text-[20px] font-semibold leading-tight">Classes at {studio.name}</div>
            <div className="mt-1 text-[14px] text-white/[0.62]">See this week's times. Book in the Tamareen app with credits that work at every studio.</div>
          </div>
          <BarButton onClick={openSchedule}>View schedule</BarButton>
          <div className="hidden lg:block mt-5">
            {next && (
              <SideFact label="Next class">
                {next.name || 'Class'}<span className="block text-[13px] font-normal text-white/55">{whenChip(next.startTime)}</span>
              </SideFact>
            )}
            {thisWeek > 0 && <SideFact label="Next 7 days">{thisWeek} {thisWeek === 1 ? 'class' : 'classes'}</SideFact>}
            {studio.area && <SideFact label="Area">{studio.area}</SideFact>}
            <div className="mt-2"><SideStoreLinks /></div>
          </div>
        </FixedBar>}>
      <PhotoHeader
        photos={photoList(studio.images, studioImage(studio))}
        alt={studio.name}
        ratio="studio"
        backHref="/explore/"
        backLabel="Back to Explore"
        shareTitle={studio.name}
        sharePath={studioSharePath(studio)}
      />
      <PageSheet>
        <Eyebrow>{dots('Studio', studio.area)}</Eyebrow>
        <PageTitle>{studio.name}</PageTitle>
        {place && <PlaceLine>{place}</PlaceLine>}

        {studio.description && (
          <>
            <SectionLabel>About</SectionLabel>
            <ReadMore text={studio.description} />
          </>
        )}

        {hasMap && (
          <>
            <SectionLabel>Location</SectionLabel>
            <MapCard lat={Number(studio.latitude)} lng={Number(studio.longitude)} area={studio.area || studio.name} />
          </>
        )}

        {names.length > 0 && (
          <>
            <SectionLabel>At the studio</SectionLabel>
            <AmenityGrid names={names} />
          </>
        )}

        {weekly.length > 0 && (
          <>
            <SectionLabel>Weekly classes</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {weekly.map(([href, label]) => (
                <a key={href} href={href} className="rounded-[10px] bg-[#3B3B3B] px-3.5 py-2 text-[14px] font-medium text-[#F5F5F3] hover:bg-[#4a4a4a]">{label}</a>
              ))}
            </div>
          </>
        )}

        {others.length > 0 && (
          <>
            <SectionLabel>Similar studios</SectionLabel>
            <SideScroll>{others.map((s) => <StudioCard key={s.uuid} studio={s} />)}</SideScroll>
          </>
        )}

        <ReportLine />
      </PageSheet>
    </WebShell>
  );
};

const TZ = 'Asia/Beirut';
/** Midday in Beirut on a "YYYY-MM-DD" day, so adding days never slips across midnight. */
const atNoon = (key: string) => new Date(`${key}T12:00:00+02:00`);
const addDays = (key: string, n: number) => dayKey(new Date(atNoon(key).getTime() + n * 86400000).toISOString());

/**
 * The studio's schedule, in What's on's look: same header, Anton title, day buttons
 * (today + 13 days, with how many classes each), and that day's classes as rows
 * with a white Book that opens "Book in the app".
 */
const ScheduleView: React.FC<{ studio: Studio; classes: ClassItem[]; onBack: () => void }> = ({ studio, classes, onBack }) => {
  const today = dayKey(new Date().toISOString());
  const upcoming = useMemo(
    () => classes.filter(isUpcoming).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [classes],
  );
  const countByDay = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of upcoming) m.set(dayKey(c.startTime), (m.get(dayKey(c.startTime)) || 0) + 1);
    return m;
  }, [upcoming]);
  // Day buttons: today and the next 13 days, like What's on's day chips.
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const [selected, setSelected] = useState(() => (upcoming[0] ? dayKey(upcoming[0].startTime) : today));
  const [booking, setBooking] = useState<ClassItem | null>(null);
  const items = upcoming.filter((c) => dayKey(c.startTime) === selected);
  const dayName = (k: string) => (k === today ? 'Today' : k === addDays(today, 1) ? 'Tomorrow'
    : new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric' }).format(atNoon(k)));
  const nextDay = days.find((k) => k > selected && countByDay.get(k));

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <WebShell>
      <div className="px-4 pt-6 lg:px-0 lg:pt-10">
        <button type="button" onClick={onBack} className="inline-flex min-h-[44px] items-center gap-2 text-[15px] text-[#c2c2be] hover:text-white">
          <ArrowLeft className="h-[18px] w-[18px]" /> Back to {studio.name}
        </button>
        <div className="mt-4">
          <Eyebrow>{dots('Schedule', studio.area)}</Eyebrow>
          <PageTitle>{studio.name}</PageTitle>
          <p className="mt-3 text-[17px] text-[#c2c2be]">
            {upcoming.length ? `${upcoming.length} ${upcoming.length === 1 ? 'class' : 'classes'} coming up. Pick a day, then book in the app.` : 'No classes coming up yet.'}
          </p>
        </div>

        <div role="group" aria-label="Day" className="-mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
          {days.map((k) => {
            const on = k === selected;
            const n = countByDay.get(k) || 0;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setSelected(k)}
                className={`flex min-h-[44px] shrink-0 flex-col items-center justify-center rounded-[10px] px-3.5 py-1.5 text-[15px] font-semibold ${
                  on ? 'border-2 border-[#B4E443] text-[#B4E443]' : `border ${n ? 'border-[#8e8e91] text-white' : 'border-[#3a393c] text-[#c2c2be] font-medium'}`
                }`}
              >
                <span className="whitespace-nowrap">{dayName(k)}</span>
                <span className={`text-[12px] font-medium ${on ? 'text-[#B4E443]' : 'text-[#c2c2be]'}`}>{n ? `${n} ${n === 1 ? 'class' : 'classes'}` : 'None'}</span>
              </button>
            );
          })}
        </div>

        <h2 className="mt-10 font-anton text-[32px] font-normal uppercase leading-none text-[#f5f5f3] lg:text-[44px]">
          {longDay(atNoon(selected).toISOString())}
        </h2>
        {items.length === 0 ? (
          <div className="mt-5 rounded-[18px] border border-[#3a393c] bg-[#19191a] px-5 py-8">
            <p className="text-[18px] font-semibold">No classes on this day</p>
            {nextDay ? (
              <button type="button" onClick={() => setSelected(nextDay)} className="mt-3 inline-flex min-h-[44px] items-center text-[16px] font-semibold text-white underline underline-offset-4">
                Next classes: {dayName(nextDay)}
              </button>
            ) : (
              <p className="mt-2 text-[15px] text-[#c2c2be]">New dates appear here as soon as the studio adds them.</p>
            )}
          </div>
        ) : (
          <ol className="mt-4 border-t border-[#3a393c]">
            {items.map((c) => {
              const level = levelLabel(c.level);
              const seats = Number(c.seatsLeft ?? 0);
              const spots = c.isFull ? 'Full · waitlist in the app' : seats > 0 && seats <= 5 ? `${seats} spot${seats === 1 ? '' : 's'} left` : '';
              const [hm, ap] = formatTime(c.startTime).split(' ');
              const name = classTitle(c);
              const shownName = c.womenOnly ? name.replace(/\s*[-–—|(:]*\s*(ladies|women)[\s-]*only\)?\s*$/i, '').trim() || name : name;
              return (
                <li key={c.uuid} className="grid grid-cols-[84px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-[#3a393c] py-5 lg:grid-cols-[120px_minmax(0,1fr)_auto_auto] lg:gap-x-6">
                  <time dateTime={c.startTime} className="font-anton text-[30px] leading-none text-[#f5f5f3] lg:text-[40px]">
                    {hm}<span className="ml-1 font-outfit text-[13px] font-semibold text-[#c2c2be]">{ap}</span>
                  </time>
                  <div className="min-w-0">
                    <a href={weeklyPath(studio, c) || `/class/${encodeURIComponent(c.uuid)}`} className="text-[17px] font-semibold text-white hover:underline lg:text-[19px]">{shownName}</a>
                    {c.womenOnly && <span className="ml-2 inline-flex items-center rounded-lg border border-[#8e8e91] px-2 py-0.5 align-middle text-[13px] font-medium text-white">Ladies only</span>}
                    <p className="mt-1 text-[15px] text-[#c2c2be]">{dots(c.durationMinutes ? `${c.durationMinutes} min` : null, level, spots || null)}</p>
                    <p className="mt-1 text-[15px] font-semibold text-white lg:hidden">{creditsLabel(c.credits)}</p>
                  </div>
                  <span className="hidden text-[16px] font-semibold text-white lg:block">{creditsLabel(c.credits)}</span>
                  <button
                    type="button"
                    onClick={() => setBooking(c)}
                    aria-label={`Book ${shownName} at ${studio.name}, ${dayName(selected)} ${formatTime(c.startTime)}`}
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-white px-5 text-[16px] font-semibold text-[#121212]"
                  >
                    {c.isFull ? 'Waitlist' : 'Book'}
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </div>
      {booking && (
        <AppSheet path={`class/${encodeURIComponent(booking.uuid)}`} title={`Book ${booking.name || 'this class'}`} onClose={() => setBooking(null)} />
      )}
    </WebShell>
  );
};

export default StudioPage;
