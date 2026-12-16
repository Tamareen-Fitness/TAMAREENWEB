import React, { useEffect, useMemo } from 'react';
import { getCatalog, studioImage, Studio, ClassItem } from '../../config/api';
import { groupByType, typePlacePath, studioPlace, PLACES, TypePlaceRoute, ClassType } from '../../share/places.mjs';
import { studioSharePath } from '../../share/routes.mjs';
import { WebShell, useLoad, LoadingBlock, MessageBlock, Photo } from '../../components/web/WebShell';
import { GetTheAppCard } from '../../components/web/GetTheApp';
import ClassRow from '../../components/web/ClassRow';

const lower = (name: string) => (/^[A-Z]{2,}/.test(name) ? name : name.toLowerCase());
const counts = (studios: number, classes: number) =>
  `${studios} studio${studios === 1 ? '' : 's'} · ${classes} upcoming class${classes === 1 ? '' : 'es'}`;

/**
 * "Type + place" pages: /classes (every class type in Beirut) and /classes/<type>-<place>
 * (e.g. /classes/yoga-beirut: the studios that run it and their next classes).
 * The server already put the same content in the HTML for search engines (share/places.mjs).
 */
const ClassTypesPage: React.FC<{ route: TypePlaceRoute }> = ({ route }) => {
  const res = useLoad(getCatalog, []);
  const place = PLACES.find((p) => route.kind === 'type' && p.slug === route.place) || PLACES[0];

  const types: ClassType<ClassItem, Studio>[] = useMemo(() => (res.state === 'ready' ? groupByType<ClassItem, Studio>(res.data) : []), [res]);
  const live = types.filter((t) => t.classes.length > 0);
  const type = route.kind === 'type' ? types.find((t) => t.slug === route.type) : undefined;
  const title = type ? `${type.name} classes in ${place.name}` : `Fitness classes in ${place.name}`;

  useEffect(() => {
    if (res.state === 'ready') document.title = `${title} | Tamareen`;
  }, [res.state, title]);

  if (res.state === 'loading') return <WebShell><div className="px-6"><LoadingBlock /></div></WebShell>;
  if (res.state !== 'ready') {
    return <WebShell><MessageBlock title="Couldn't load classes" text="Please check your connection and try again." /></WebShell>;
  }

  const otherTypes = live.filter((t) => t.slug !== type?.slug);
  const typeChips = (
    <div className="flex flex-wrap gap-2">
      {otherTypes.map((t) => (
        <a key={t.slug} href={typePlacePath(t, place)} className="rounded-[10px] bg-[#3B3B3B] px-3.5 py-2 text-[14px] font-medium text-[#F5F5F3] hover:bg-[#4a4a4a]">
          {t.name}
        </a>
      ))}
    </div>
  );

  if (route.kind === 'type' && !type) {
    return (
      <WebShell>
        <MessageBlock title="We don't have this type of class" text="Have a look at what's on in Beirut instead." />
        <div className="px-6 mt-2">{typeChips}</div>
      </WebShell>
    );
  }

  if (!type) {
    // Overview: every type with upcoming classes.
    return (
      <WebShell>
        <div className="px-6">
          <span className="eyebrow mt-6">Classes</span>
          <h1 className="mt-2 display text-[48px] sm:text-6xl">Fitness classes <span className="text-app-lime">in {place.name}</span></h1>
          <p className="mt-3 text-lg text-app-muted">Every type of class you can book on Tamareen, with one credit wallet that works at every studio.</p>
          {live.length === 0 ? (
            <p className="mt-8 rounded-[28px] bg-app-card p-5 text-app-muted">Nothing scheduled right now. New classes go up every week.</p>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {live.map((t) => (
                <a key={t.slug} href={typePlacePath(t, place)} className="rounded-[18px] bg-app-card border border-white/[0.06] p-5 transition-all hover:border-app-lime/30 hover:-translate-y-0.5">
                  <div className="text-xl font-semibold">{t.name}</div>
                  <div className="mt-1 text-app-muted">{counts(t.studios.length, t.classes.length)}</div>
                </a>
              ))}
            </div>
          )}
          <div className="mt-10">
            <GetTheAppCard title="Ready to train?" text="Download Tamareen free, sign in with your phone number and book your first class in a minute." />
          </div>
        </div>
      </WebShell>
    );
  }

  // Classes don't carry their studio's name; fill it in from the studio list.
  const studios = new Map<string, Studio>(type.studios.map((s) => [s.uuid, s]));
  const withHost = (c: ClassItem): ClassItem => {
    const s = c.gymId ? studios.get(c.gymId) : undefined;
    return c.host?.name || !s ? c : { ...c, host: { uuid: s.uuid, name: s.name, area: studioPlace(s) || null } };
  };
  const next = type.classes.slice(0, 20).map(withHost);
  const noun = lower(type.name);

  return (
    <WebShell>
      <div className="px-6">
        <a href="/classes" className="eyebrow mt-6 hover:text-white">Classes in {place.name}</a>
        <h1 className="mt-2 display text-[48px] sm:text-6xl">{type.name} <span className="text-app-lime">in {place.name}</span></h1>
        <p className="mt-3 text-lg text-app-muted">
          {type.studios.length
            ? `${type.studios.length === 1 ? 'One studio runs' : `${type.studios.length} studios run`} ${noun} classes in and around ${place.name} on Tamareen. Book any of them with one credit wallet, no membership.`
            : `No ${noun} classes are scheduled right now. New classes go up every week.`}
        </p>

        {type.studios.length > 0 && (
          <section className="mt-8">
            <h2 className="text-[26px] font-bold tracking-tight mb-4">Studios</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {type.studios.map((s) => (
                <a key={s.uuid} href={studioSharePath(s)} className="rounded-sheet overflow-hidden bg-app-card border border-white/[0.06] transition-all hover:border-app-lime/30 hover:-translate-y-0.5">
                  <Photo src={studioImage(s)} alt={s.name} className="w-full aspect-[4/3]" />
                  <div className="p-4">
                    <div className="font-semibold text-lg truncate">{s.name}</div>
                    {studioPlace(s) && <div className="text-app-muted truncate">{studioPlace(s)}</div>}
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {next.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[26px] font-bold tracking-tight mb-4">Upcoming {noun} classes</h2>
            <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-4">{next.map((c) => <ClassRow key={c.uuid} c={c} showDay />)}</div>
          </section>
        )}

        {otherTypes.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[26px] font-bold tracking-tight mb-4">Other classes in {place.name}</h2>
            {typeChips}
          </section>
        )}

        <div className="mt-10">
          <GetTheAppCard title={`Book ${noun} in ${place.name}`} text="Download Tamareen to book here and at other studios across Beirut, all with one credit wallet." />
        </div>
      </div>
    </WebShell>
  );
};

export default ClassTypesPage;
