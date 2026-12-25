import React, { useEffect } from 'react';
import {
  getStudioBySlug, listStudioClasses, getCatalog, classTitle, classImage, studioImage, photoList, creditsLabel, levelLabel,
  openLabel, whenChip, isUpcoming, Studio, ClassItem,
} from '../../config/api';
import { weeklyDates, weeklyPattern, weeklyPath, WeeklyRoute } from '../../share/weekly.mjs';
import { groupByType, typePlacePath, studioPlace } from '../../share/places.mjs';
import { studioSharePath } from '../../share/routes.mjs';
import { WebShell, useLoad, LoadingBlock, MessageBlock, dots } from '../../components/web/WebShell';
import { BookBar, SideFact } from '../../components/web/GetTheApp';
import {
  PhotoHeader, PageSheet, PageTitle, PlaceLine, SectionLabel, ReadMore, MapCard, ListRow, ReportLine,
} from '../../components/web/AppPage';
import ClassRow from '../../components/web/ClassRow';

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
  const level = levelLabel(next.level);
  const hasMap = studio.latitude != null && studio.longitude != null;

  const bar = (
    <BookBar
      path={`class/${encodeURIComponent(next.uuid)}`}
      primary={creditsLabel(next.credits)}
      secondary={`Next: ${whenChip(next.startTime)}`}
      state={next.isFull ? 'full' : 'open'}
      sheetTitle={`Book ${name}`}
    >
      <SideFact label="When">{pattern}</SideFact>
      <SideFact label="Studio"><a href={studioHref} className="hover:text-app-lime">{studio.name}</a></SideFact>
      {next.durationMinutes ? <SideFact label="Length">{next.durationMinutes} min</SideFact> : null}
      {level && <SideFact label="Level">{level}</SideFact>}
    </BookBar>
  );

  return (
    <WebShell header={false} bar={bar}>
      <PhotoHeader
        photos={photoList(next.images, classImage(next))}
        alt={name || ''}
        ratio="class"
        backHref={studioHref}
        backLabel={`Back to ${studio.name}`}
        shareTitle={name || studio.name}
        sharePath={`${studioHref}/${route.name}`}
      />
      <PageSheet>
        <p className="mb-1 text-[14px] font-semibold text-app-lime">Weekly class</p>
        <PageTitle>{name}</PageTitle>
        <PlaceLine><a href={studioHref} className="hover:text-white">{studio.name}</a>{place ? ` · ${place}` : ''}</PlaceLine>
        <p className="mt-1.5 text-[16px] font-medium text-white">{pattern}</p>
        <p className="mt-1 text-[15px] text-white/[0.62]">
          {dots(next.durationMinutes ? `${next.durationMinutes} min` : null, level, creditsLabel(next.credits))}
        </p>
        {next.womenOnly && (
          <span className="mt-3 inline-flex rounded-full border border-app-lime px-3 py-1 text-[13px] font-medium text-app-lime">Ladies only</span>
        )}

        <SectionLabel>Next dates</SectionLabel>
        <div className="space-y-3.5 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-4">
          {dates.slice(0, 12).map((c) => <ClassRow key={c.uuid} c={{ ...c, host }} showDay studio={null} rel="nofollow" />)}
        </div>

        {next.description && (
          <>
            <SectionLabel>About</SectionLabel>
            <ReadMore text={next.description} />
          </>
        )}

        {hasMap && (
          <>
            <SectionLabel>Location</SectionLabel>
            <MapCard lat={Number(studio.latitude)} lng={Number(studio.longitude)} area={place || studio.name} />
          </>
        )}

        <SectionLabel>Studio</SectionLabel>
        <ListRow href={studioHref} image={studioImage(studio)} title={studio.name} sub={dots(place, openLabel(studio))} />

        {types.length > 0 && (
          <>
            <SectionLabel>More like this</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {types.map((t) => (
                <a key={t.slug} href={typePlacePath(t)} className="rounded-[10px] bg-[#3B3B3B] px-3.5 py-2 text-[14px] font-medium text-[#F5F5F3] hover:bg-[#4a4a4a]">
                  {t.name} in Beirut
                </a>
              ))}
            </div>
          </>
        )}

        <ReportLine />
      </PageSheet>
    </WebShell>
  );
};

export default WeeklyClassPage;
