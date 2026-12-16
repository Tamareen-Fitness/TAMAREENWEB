// Studio page, laid out like the app's studio screen (Screens/GymDetails):
// photos, name, "Area · Open", About, Location, At the studio, Similar studios,
// and a "View schedule" bar that opens the app's schedule screen (Screens/GymSchedule).
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getStudio, getStudioBySlug, listStudioClasses, getAmenities, getSimilarStudios, studioImage, photoList, openLabel,
  dayKey, isUpcoming, longDay, whenChip, Studio, ClassItem, Amenity,
} from '../../config/api';
import { studioSharePath } from '../../share/routes.mjs';
import { weeklyPath } from '../../share/weekly.mjs';
import { WebShell, useLoad, LoadingBlock, MessageBlock, dots } from '../../components/web/WebShell';
import { AppSheet, SideFact, SideStoreLinks } from '../../components/web/GetTheApp';
import ClassRow from '../../components/web/ClassRow';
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

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const TZ = 'Asia/Beirut';
/** Midday in Beirut on a "YYYY-MM-DD" day, so adding days never slips across midnight. */
const atNoon = (key: string) => new Date(`${key}T12:00:00+02:00`);
const addDays = (key: string, n: number) => dayKey(new Date(atNoon(key).getTime() + n * 86400000).toISOString());
const weekday = (key: string) => atNoon(key).getUTCDay();

/**
 * The app's studio schedule screen: back button and studio name, a week of days
 * (lime circle on the chosen day, a dot under days with classes), the chosen
 * day as "Wednesday, Dec 16", and that day's classes.
 */
const ScheduleView: React.FC<{ studio: Studio; classes: ClassItem[]; onBack: () => void }> = ({ studio, classes, onBack }) => {
  const today = dayKey(new Date().toISOString());
  const upcoming = useMemo(
    () => classes.filter(isUpcoming).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [classes],
  );
  const daysWithClasses = useMemo(() => new Set(upcoming.map((c) => dayKey(c.startTime))), [upcoming]);
  const [selected, setSelected] = useState(() => (upcoming[0] ? dayKey(upcoming[0].startTime) : today));
  const [booking, setBooking] = useState<ClassItem | null>(null);
  const weekStart = addDays(selected, -weekday(selected));
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const month = new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'long', year: 'numeric' }).format(atNoon(selected));
  const items = upcoming.filter((c) => dayKey(c.startTime) === selected);
  const studioLine = dots(studio.name, studio.area);
  const prevWeek = addDays(selected, -7) < today ? today : addDays(selected, -7);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-app-bg font-outfit text-white">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-3 px-5 pb-2 pt-4">
          <button type="button" onClick={onBack} aria-label="Back" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.08]">
            <ArrowLeft className="h-[18px] w-[18px]" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-[20px] font-semibold">{studio.name}</h1>
        </div>

        <div className="px-5 pt-3">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Previous week" onClick={() => setSelected(prevWeek)} disabled={weekStart <= today}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] disabled:opacity-30">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[22px] font-semibold">{month}</span>
            <button type="button" aria-label="Next week" onClick={() => setSelected(addDays(selected, 7))}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08]">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-7 text-center" role="tablist" aria-label="Days">
            {week.map((k) => (
              <span key={`l-${k}`} className="pb-2 text-[14px] text-white/50">{DAY_LETTERS[weekday(k)]}</span>
            ))}
            {week.map((k) => {
              const isSel = k === selected;
              return (
                <button key={k} type="button" role="tab" aria-selected={isSel} disabled={k < today} onClick={() => setSelected(k)}
                  className="flex flex-col items-center disabled:opacity-30">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full text-[18px] ${isSel ? 'bg-app-lime font-semibold text-[#141414]' : 'font-medium text-white'}`}>
                    {Number(k.slice(8))}
                  </span>
                  <span className={`mt-1 h-1.5 w-1.5 rounded-full ${daysWithClasses.has(k) ? 'bg-app-lime' : 'bg-transparent'}`} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 min-h-screen rounded-t-[34px] bg-app-card px-5 pb-16 pt-6">
          <p className="mb-3.5 text-[17px] font-medium text-white/[0.84]">{longDay(atNoon(selected).toISOString())}</p>
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-[20px] font-semibold">No classes on this date</p>
              <p className="mt-2 text-[15px] text-white/[0.68]">Try another day to see this studio schedule.</p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {items.map((c) => <ClassRow key={c.uuid} c={c} studio={studioLine} onBook={() => setBooking(c)} />)}
            </div>
          )}
        </div>
      </div>
      {booking && (
        <AppSheet path={`class/${encodeURIComponent(booking.uuid)}`} title={`Book ${booking.name || 'this class'}`} onClose={() => setBooking(null)} />
      )}
    </div>
  );
};

export default StudioPage;
