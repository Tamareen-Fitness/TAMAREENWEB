import React from 'react';
import { renderToString } from 'react-dom/server';
import App, { Page } from './App';
import { pages, renderHead, explorePage, exploreIntroHtml, SITE_URL } from './seo';

export const render = (page: Page) => ({
  html: renderToString(<App page={page} />),
  head: renderHead(pages[page]),
  path: pages[page].path,
});

export const exploreHead = () => renderHead(explorePage);

export { pages, SITE_URL, exploreIntroHtml };
