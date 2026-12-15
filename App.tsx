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
import ClassPage from './pages/web/ClassPage';
import StudioPage from './pages/web/StudioPage';
import ExplorePage from './pages/web/ExplorePage';


export type Page = 'user' | 'studio' | 'privacy' | 'support';

/** Pages built from live data in the browser (not pre-rendered). Same URLs the app shares. */
export type WebRoute = { kind: 'class' | 'gym'; id: string } | { kind: 'explore' };

export const webRouteFromPath = (path: string): WebRoute | null => {
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/explore') return { kind: 'explore' };
  const m = p.match(/^\/(class|gym)\/([^/]+)$/);
  if (!m) return null;
  let id = m[2];
  try { id = decodeURIComponent(id); } catch { /* keep raw */ }
  return { kind: m[1] as 'class' | 'gym', id };
};

export const WebApp: React.FC<{ route: WebRoute }> = ({ route }) => {
  if (route.kind === 'class') return <ClassPage id={route.id} />;
  if (route.kind === 'gym') return <StudioPage id={route.id} />;
  return <ExplorePage />;
};

export const pageFromPath = (path: string): Page => {
  const p = path.replace(/\/+$/, '') || '/';
  if (p === '/partners') return 'studio';
  if (p === '/privacy-policy') return 'privacy';
  if (p === '/support') return 'support';
  return 'user';
};

const App: React.FC<{ page: Page }> = ({ page }) => (
  // Every page shares the same nav and footer, so the whole site reads as one.
  <div className="min-h-screen overflow-x-clip bg-app-bg selection:bg-app-lime/30 font-sans">
    <Navbar />
    {page === 'privacy' ? <PrivacyPolicyPage /> : page === 'support' ? <SupportPage /> : (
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
