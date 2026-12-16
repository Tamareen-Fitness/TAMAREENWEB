import React, { useEffect, useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  getStudio, getStudioBySlug, listStudioClasses, studioImage, dayKey, dayChipLabel, isUpcoming, placeLine, Studio, ClassItem,
} from '../../config/api';
import { studioSharePath } from '../../share/routes.mjs';
import { WebShell, PhotoButtons, useLoad, LoadingBlock, MessageBlock, Photo } from '../../components/web/WebShell';
import { BookBar, GetTheAppCard } from '../../components/web/GetTheApp';
import ClassRow from '../../components/web/ClassRow';
import { DayChip, ChipRow } from '../../components/web/Chips';

// Opened as /gym/<id> (what the app shares) or /<short name> (a studio's Instagram bio).
const StudioPage: React.FC<{ id?: string; slug?: string }> = ({ id, slug }) => {
  const res = useLoad(async () => {
    if (slug) {
      const studio = await getStudioBySlug(slug);
      const classes = await listStudioClasses(studio.uuid).catch(() => [] as ClassItem[]);
      return { studio, classes };
    }
    const [studio, classes] = await Promise.all([
      getStudio(id || ''),
      listStudioClasses(id || '').catch(() => [] as ClassItem[]),
    ]);
    return { studio, classes };
  }, [id, slug]);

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
  // The app only knows /gym/<id>, so "Open it" always uses the long id.
  return <StudioView studio={res.data.studio} classes={res.data.classes} path={`gym/${encodeURIComponent(res.data.studio.uuid)}`} />;
};

const StudioView: React.FC<{ studio: Studio; classes: ClassItem[]; path: string }> = ({ studio, classes, path }) => {
  const place = placeLine(studio.area, studio.location);
  const mapUrl = studio.latitude != null && studio.longitude != null
    ? `https://www.google.com/maps/search/?api=1&query=${studio.latitude},${studio.longitude}`
    : null;
  const noun = studio.hostOnly ? 'events' : 'classes';

  const days = useMemo(() => {
    const out: { key: string; label: string; items: ClassItem[] }[] = [];
    const sorted = classes.filter(isUpcoming).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    for (const c of sorted) {
      const key = dayKey(c.startTime);
      let day = out.find((d) => d.key === key);
      if (!day) out.push((day = { key, label: dayChipLabel(c.startTime), items: [] }));
      day.items.push(c);
    }
    return out;
  }, [classes]);
  const [picked, setPicked] = useState<string | null>(null);
  const day = days.find((d) => d.key === picked) || days[0];

  return (
    <WebShell
      header={false}
      bar={<BookBar path={path} primary={studio.name} secondary={place || undefined} sheetTitle={`Book at ${studio.name}`} />}
    >
      <div className="relative">
        <Photo src={studioImage(studio)} alt={studio.name} className="w-full aspect-[5/4] rounded-br-[56px]" />
        <PhotoButtons backHref="/explore/" backLabel="Back to Explore" sharePath={studioSharePath(studio)} shareTitle={studio.name} />
      </div>

      <div className="px-6">
        <h1 className="mt-7 text-[34px] font-bold tracking-[-0.03em] leading-tight">{studio.name}</h1>
        {place && <p className="mt-1 text-xl text-app-muted">{place}</p>}
        {studio.description && <p className="mt-4 text-white/90 text-lg leading-relaxed whitespace-pre-line">{studio.description}</p>}

        {mapUrl && (
          <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-6 flex items-center gap-3 rounded-[28px] bg-app-card p-4">
            <span className="w-11 h-11 rounded-full bg-app-lime/15 text-app-lime flex items-center justify-center shrink-0"><MapPin className="w-5 h-5" /></span>
            <span className="min-w-0">
              <span className="block font-semibold">Directions</span>
              <span className="block text-app-muted truncate">{place || 'Open in Maps'}</span>
            </span>
          </a>
        )}

        <section className="mt-10">
          <h2 className="text-[26px] font-bold tracking-tight mb-4">{studio.hostOnly ? 'Upcoming events' : 'Classes as you go'}</h2>
          {days.length === 0 ? (
            <p className="rounded-[28px] bg-app-card p-5 text-app-muted">
              Nothing scheduled right now. Get the app to see new {noun} as soon as they go up.
            </p>
          ) : (
            <>
              <ChipRow role="tablist" className="mb-3.5">
                {days.map((d) => (
                  <DayChip key={d.key} label={d.label} selected={d.key === day.key} onClick={() => setPicked(d.key)} />
                ))}
              </ChipRow>
              <div className="space-y-3.5">
                {day.items.map((c) => <ClassRow key={c.uuid} c={c} studio={null} />)}
              </div>
            </>
          )}
        </section>

        <div className="mt-10">
          <GetTheAppCard title={`Train at ${studio.name}`} text="Download Tamareen to book here and at other studios across Beirut, all with one credit wallet." />
        </div>
      </div>
    </WebShell>
  );
};

export default StudioPage;
