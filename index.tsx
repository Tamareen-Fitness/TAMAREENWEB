import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { pageFromPath, webRouteFromPath, WebApp } from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Could not find root element to mount to');

const webRoute = webRouteFromPath(window.location.pathname);

const app = (
  <React.StrictMode>
    {webRoute ? <WebApp route={webRoute} /> : <App page={pageFromPath(window.location.pathname)} />}
  </React.StrictMode>
);

// Static pages are pre-rendered to HTML at build time; hydrate when that markup is present.
// Class, studio and explore pages load live data, so they always render fresh.
if (!webRoute && rootElement.firstElementChild) {
  ReactDOM.hydrateRoot(rootElement, app);
} else {
  rootElement.replaceChildren();
  ReactDOM.createRoot(rootElement).render(app);
}
