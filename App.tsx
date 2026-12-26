import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Pricing from './components/Pricing';
import FAQ from './components/FAQ';
import StudioCTA from './components/StudioCTA';
import Footer from './components/Footer';
import StudioLanding from './components/StudioLanding';
import Story from './components/Story';
import Statement from './components/Statement';
import DownloadCTA from './components/DownloadCTA';
import PrivacyPolicyPage from './pages/public/PrivacyPolicyPage';
import SupportPage from './pages/public/SupportPage';
import DeleteAccountPage from './pages/public/DeleteAccountPage';
import ClassPage from './pages/web/ClassPage';
import StudioPage from './pages/web/StudioPage';
import ExplorePage from './pages/web/ExplorePage';
import ClassTypesPage from './pages/web/ClassTypesPage';
import WeeklyClassPage from './pages/web/WeeklyClassPage';
import { sharedRoute } from './share/routes.mjs';
import { typePlaceRoute, TypePlaceRoute } from './share/places.mjs';
import { weeklyRoute, WeeklyRoute } from './share/weekly.mjs';


export type Page = 'user' | 'studio' | 'privacy' | 'support' | 'deleteAccount';

/** Pages built from live data in the browser (not pre-rendered). Same URLs the app shares. */
// /class/<id>, /gym/<id> and /<studio short name> (see share/routes.mjs), plus /explore.
export type WebRoute =
  | { kind: 'class' | 'gym'; id: string }
  | { kind: 'short'; slug: string }
  | { kind: 'code'; code: string }
  | { kind: 'explore' }
  | TypePlaceRoute
  | WeeklyRoute;

export const webRouteFromPath = (path: string): WebRoute | null => {
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/explore') return { kind: 'explore' };
  return typePlaceRoute(p) || weeklyRoute(p) || sharedRoute(p);
};

export const WebApp: React.FC<{ route: WebRoute }> = ({ route }) => {
  if (route.kind === 'class') return <ClassPage id={route.id} />;
  if (route.kind === 'code') return <ClassPage code={route.code} />;
  if (route.kind === 'gym') return <StudioPage id={route.id} />;
  if (route.kind === 'short') return <StudioPage slug={route.slug} />;
  if (route.kind === 'types' || route.kind === 'type') return <ClassTypesPage route={route} />;
  if (route.kind === 'weekly') return <WeeklyClassPage route={route} />;
  return <ExplorePage />;
};

export const pageFromPath = (path: string): Page => {
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/partners') return 'studio';
  if (p === '/privacy-policy') return 'privacy';
  if (p === '/support') return 'support';
  if (p === '/delete-account') return 'deleteAccount';
  return 'user';
};

const App: React.FC<{ page: Page }> = ({ page }) => (
  // Every page shares the same nav and footer, so the whole site reads as one.
  <div className="min-h-screen overflow-x-clip bg-app-bg selection:bg-app-lime/30 font-sans">
    <Navbar />
    {page === 'privacy' ? <PrivacyPolicyPage /> : page === 'support' ? <SupportPage /> : page === 'deleteAccount' ? <DeleteAccountPage /> : (
      <main>
        {page === 'user' ? (
          <>
            <Hero />
            <Story />
            <Statement />
            <Features />
            <Pricing />
            <StudioCTA />
            <FAQ />
            <DownloadCTA />
          </>
        ) : (
          <StudioLanding />
        )}
      </main>
    )}
    <Footer />
  </div>
);

export default App;
