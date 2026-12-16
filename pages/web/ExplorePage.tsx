import React from 'react';
import { getExplore, ExploreList } from '../../config/api';
import { WebShell, useLoad, LoadingBlock, Photo } from '../../components/web/WebShell';
import { GetTheAppCard } from '../../components/web/GetTheApp';
import ClassRow from '../../components/web/ClassRow';

const EMPTY: ExploreList = { events: [], classes: [], studios: [], updatedAt: null };

/**
 * What's on: upcoming events, classes and studios. The list comes from the website's own
 * server (public fields only, kept 60 s, last good copy if the backend is slow), so this
 * page never shows an error: at worst a short "updating" note and the app links.
 */
const ExplorePage: React.FC = () => {
  const res = useLoad(getExplore, []);

  if (res.state === 'loading') return <WebShell><div className="px-6"><LoadingBlock /></div></WebShell>;
  const { events, classes, studios } = res.state === 'ready' ? res.data : EMPTY;
  const nothing = !events.length && !classes.length && !studios.length;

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

        {nothing && (
          <p className="mt-8 rounded-[18px] bg-app-card p-5 text-[15px] text-white/70">
            The list is updating. Open the Tamareen app to see every class right now.
          </p>
        )}

        {studios.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[26px] font-bold tracking-tight mb-4">Studios</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {studios.map((s) => (
                <a key={s.uuid} href={s.slug ? `/${encodeURIComponent(s.slug)}` : `/gym/${encodeURIComponent(s.uuid)}`} className="rounded-sheet overflow-hidden bg-app-card border border-white/[0.06] transition-all hover:border-app-lime/30 hover:-translate-y-0.5">
                  <Photo src={s.cover || s.logo || null} alt={s.name} className="w-full aspect-[4/3]" />
                  <div className="p-4">
                    <div className="font-semibold text-lg truncate">{s.name}</div>
                    {s.area && <div className="text-app-muted truncate">{s.area}</div>}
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
