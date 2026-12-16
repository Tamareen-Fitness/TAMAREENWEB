import React from 'react';
import { getHome, isUpcoming, studioImage, ClassItem } from '../../config/api';
import { WebShell, useLoad, LoadingBlock, MessageBlock, Photo } from '../../components/web/WebShell';
import { GetTheAppCard } from '../../components/web/GetTheApp';
import ClassRow from '../../components/web/ClassRow';

/** What's on: upcoming events, a few classes and the studios — the app's home data for guests. */
const ExplorePage: React.FC = () => {
  const res = useLoad(getHome, []);

  if (res.state === 'loading') return <WebShell><div className="px-6"><LoadingBlock /></div></WebShell>;
  if (res.state !== 'ready') {
    return <WebShell><MessageBlock title="Couldn't load classes" text="Please check your connection and try again." /></WebShell>;
  }

  const { upcomingEvents = [], gymsNearYou = [], recommendedClasses = [], randomClasses = [] } = res.data;
  const byTime = (a: ClassItem, b: ClassItem) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
  // Classes on home don't carry their studio; fill it in from the studio list.
  const studios = new Map(gymsNearYou.map((s) => [s.uuid, s]));
  const withHost = (c: ClassItem): ClassItem => {
    const s = c.gymId ? studios.get(c.gymId) : undefined;
    return c.host?.name || !s ? c : { ...c, host: { uuid: s.uuid, name: s.name, area: s.area } };
  };
  const events = upcomingEvents.filter(isUpcoming).sort(byTime).map(withHost);
  const seen = new Set<string>();
  const classes = [...recommendedClasses, ...randomClasses].map(withHost)
    .filter((c) => isUpcoming(c) && !seen.has(c.uuid) && seen.add(c.uuid))
    .sort(byTime)
    .slice(0, 12);

  return (
    <WebShell>
      <div className="px-6">
        <span className="eyebrow mt-6">Explore</span>
        <h1 className="mt-2 display text-[56px] sm:text-7xl">What's on <span className="text-app-lime">in Beirut</span></h1>
        <p className="mt-3 text-lg text-app-muted">Classes, events and studios on Tamareen. Book them in the app.</p>
        <a href="/classes" className="mt-4 inline-block text-app-lime font-medium hover:underline">Browse by type: yoga, pilates, dance and more →</a>

        {events.length > 0 && (
          <section className="mt-8">
            <h2 className="text-[26px] font-bold tracking-tight mb-4">Upcoming events</h2>
            <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-4">{events.map((c) => <ClassRow key={c.uuid} c={c} showDay />)}</div>
          </section>
        )}

        {classes.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[26px] font-bold tracking-tight mb-4">Classes</h2>
            <div className="space-y-4 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-4">{classes.map((c) => <ClassRow key={c.uuid} c={c} showDay />)}</div>
          </section>
        )}

        {gymsNearYou.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[26px] font-bold tracking-tight mb-4">Studios</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {gymsNearYou.map((s) => (
                <a key={s.uuid} href={`/gym/${encodeURIComponent(s.uuid)}`} className="rounded-sheet overflow-hidden bg-app-card border border-white/[0.06] transition-all hover:border-app-lime/30 hover:-translate-y-0.5">
                  <Photo src={studioImage(s)} alt={s.name} className="w-full aspect-[4/3]" />
                  <div className="p-4">
                    <div className="font-semibold text-lg truncate">{s.name}</div>
                    {(s.area || s.location) && <div className="text-app-muted truncate">{s.area || s.location}</div>}
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10">
          <GetTheAppCard title="Ready to train?" text="Download Tamareen free, sign in with your phone number and book your first class in a minute." />
        </div>
      </div>
    </WebShell>
  );
};

export default ExplorePage;
