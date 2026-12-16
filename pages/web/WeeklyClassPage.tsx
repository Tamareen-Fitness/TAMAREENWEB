import React, { useEffect } from 'react';
import {
  getStudioBySlug, listStudioClasses, getCatalog, classTitle, classImage, creditsLabel, isUpcoming, Studio, ClassItem,
} from '../../config/api';
import { weeklyDates, weeklyPattern, weeklyPath, WeeklyRoute } from '../../share/weekly.mjs';
import { groupByType, typePlacePath, studioPlace } from '../../share/places.mjs';
import { studioSharePath } from '../../share/routes.mjs';
import { WebShell, PhotoButtons, useLoad, LoadingBlock, MessageBlock, Photo, dots } from '../../components/web/WebShell';
import { BookBar, GetTheAppCard } from '../../components/web/GetTheApp';
import ClassRow from '../../components/web/ClassRow';

const LEVELS: Record<string, string> = { easy: 'Beginner', medium: 'Intermediate', hard: 'Advanced' };

/**
 * Lasting page of a weekly class: tamareen.app/<studio>/<class>, e.g. /velo-beirut/sweat-and-tone.
 * Every upcoming date of that class at that studio. The server already put the same
 * content in the HTML for search engines (share/weekly.mjs).
 */
const WeeklyClassPage: React.FC<{ route: WeeklyRoute }> = ({ route }) => {
  const res = useLoad(async () => {
    const studio = await getStudioBySlug(route.studio);
    const classes = await listStudioClasses(studio.uuid).catch(() => [] as ClassItem[]);
    return { studio, classes };
  }, [route.studio, route.name]);
  // Class types for "More like this" (not needed for the page itself).
  const catalog = useLoad(getCatalog, []);

  const dates = res.state === 'ready' ? weeklyDates(res.data.classes, route.name) : [];
  const name = dates[0] ? classTitle(dates[0]) : null;
  useEffect(() => {
    if (res.state === 'ready') document.title = `${name ? `${name} at ${res.data.studio.name}` : res.data.studio.name} | Tamareen`;
  }, [res, name]);

  if (res.state === 'loading') return <WebShell header={false}><LoadingBlock /></WebShell>;
  if (res.state === 'missing') {
    return <WebShell><MessageBlock title="This studio isn't available" text="It may have moved or isn't on Tamareen anymore." /></WebShell>;
  }
  if (res.state === 'error') {
    return <WebShell><MessageBlock title="Couldn't load this class" text="Please check your connection and try again." /></WebShell>;
  }
  const studio: Studio = res.data.studio;
  const studioHref = studioSharePath(studio);
  if (!dates.length) {
    // Paused (or renamed) class: say so and show what else is on at the studio.
    const others = new Map<string, string>();
    for (const c of res.data.classes.filter(isUpcoming)) {
      const p = weeklyPath(studio, c);
      if (p && !others.has(p)) others.set(p, classTitle(c));
    }
    return (
      <WebShell>
        <MessageBlock title="No dates right now" text={`This class at ${studio.name} has no dates scheduled. Classes often pause and come back.`} />
        <div className="px-6 text-center">
          {others.size > 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {[...others].map(([href, label]) => (
                <a key={href} href={href} className="rounded-[10px] bg-[#3B3B3B] px-3.5 py-2 text-[14px] font-medium text-[#F5F5F3] hover:bg-[#4a4a4a]">{label}</a>
              ))}
            </div>
          )}
        </div>
      </WebShell>
    );
  }

  const next = dates[0];
  const place = studioPlace(studio);
  const pattern = weeklyPattern(dates);
  const host = { uuid: studio.uuid, name: studio.name, area: place || null };
  const types = catalog.state === 'ready'
    ? groupByType<ClassItem, Studio>(catalog.data).filter((t) => t.classes.some((c) => c.uuid === next.uuid))
    : [];
  const level = (next as ClassItem & { level?: string }).level;

  return (
    <WebShell
      header={false}
      bar={<BookBar path={`class/${encodeURIComponent(next.uuid)}`} primary={creditsLabel(next.credits)} secondary={pattern} sheetTitle={`Book ${name}`} />}
    >
      <div className="relative">
        <Photo src={classImage(next)} alt={name || ''} className="w-full aspect-[5/4] rounded-br-[56px]" />
        <PhotoButtons backHref={studioHref} backLabel={`Back to ${studio.name}`} sharePath={`${studioHref}/${route.name}`} shareTitle={name || studio.name} />
      </div>

      <div className="px-6">
        <div className="mt-7">
          <div className="text-app-lime font-semibold mb-1">Weekly class</div>
          <h1 className="text-[34px] font-bold tracking-[-0.03em] leading-tight">{name}</h1>
          <p className="mt-1 text-xl text-app-muted">
            <a href={studioHref} className="hover:text-white">{studio.name}</a>{place ? ` · ${place}` : ''}
          </p>
          <p className="mt-3 text-xl font-medium">{pattern}</p>
          <p className="mt-1 text-app-muted">
            {dots(next.durationMinutes ? `${next.durationMinutes} min` : null, level ? LEVELS[level] || null : null, creditsLabel(next.credits))}
          </p>
        </div>

        {next.description && (
          <section className="mt-8">
            <h2 className="text-lg text-app-muted mb-2">About this class</h2>
            <p className="text-white/90 text-lg leading-relaxed whitespace-pre-line">{next.description}</p>
          </section>
        )}

        <section className="mt-10">
          <h2 className="text-[26px] font-bold tracking-tight mb-4">Next dates</h2>
          <div className="space-y-4">
            {dates.slice(0, 12).map((c) => <ClassRow key={c.uuid} c={{ ...c, host }} showDay studio={null} />)}
          </div>
        </section>

        {types.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[26px] font-bold tracking-tight mb-4">More like this</h2>
            <div className="flex flex-wrap gap-2">
              {types.map((t) => (
                <a key={t.slug} href={typePlacePath(t)} className="rounded-[10px] bg-[#3B3B3B] px-3.5 py-2 text-[14px] font-medium text-[#F5F5F3] hover:bg-[#4a4a4a]">
                  {t.name} in Beirut
                </a>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10">
          <GetTheAppCard title={`Book ${name}`} text="Download Tamareen, sign in with your phone number and book with credits. One wallet for studios across Beirut." />
        </div>
      </div>
    </WebShell>
  );
};

export default WeeklyClassPage;
