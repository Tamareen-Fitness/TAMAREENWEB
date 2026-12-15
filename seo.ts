import { faqs } from './components/FAQ';
import {
  APP_STORE_URL, PLAY_STORE_URL, INSTAGRAM_URL, SUPPORT_EMAIL,
} from './config/links';

export const SITE_URL = 'https://tamareen.app';

interface PageSeo {
  path: string;
  title: string;
  description: string;
  ogTitle: string;
  jsonLd: object[];
}

const organization = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'Tamareen',
  alternateName: ['تمارين', 'Tamareen Fitness', 'Tamareen App'],
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/brand/apple-touch-icon.png`,
  description: 'Tamareen is a fitness class booking app for Beirut, Lebanon: one credit wallet for boutique pilates, reformer, yoga, boxing and dance studios.',
  areaServed: { '@type': 'City', name: 'Beirut', containedInPlace: { '@type': 'Country', name: 'Lebanon' } },
  parentOrganization: { '@type': 'Organization', name: 'JECG Ventures SAL' },
  sameAs: [INSTAGRAM_URL, APP_STORE_URL, PLAY_STORE_URL],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: SUPPORT_EMAIL,
    telephone: '+961-76-319-603',
    areaServed: 'LB',
    availableLanguage: ['English', 'Arabic'],
  },
};

const website = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'Tamareen',
  alternateName: 'تمارين',
  url: `${SITE_URL}/`,
  inLanguage: 'en',
  publisher: { '@id': `${SITE_URL}/#organization` },
};

const app = {
  '@type': 'MobileApplication',
  '@id': `${SITE_URL}/#app`,
  name: 'Tamareen - Fitness',
  operatingSystem: 'iOS, Android',
  applicationCategory: 'HealthApplication',
  description: 'Book pilates, reformer, yoga, Lagree, boxing and dance classes at boutique studios in Beirut with one credit wallet. No memberships, no contracts.',
  url: `${SITE_URL}/`,
  installUrl: [APP_STORE_URL, PLAY_STORE_URL],
  downloadUrl: [APP_STORE_URL, PLAY_STORE_URL],
  image: `${SITE_URL}/screens/home.webp`,
  screenshot: ['home', 'search', 'class', 'wallet'].map((s) => `${SITE_URL}/screens/${s}.webp`),
  publisher: { '@id': `${SITE_URL}/#organization` },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

const faqPage = {
  '@type': 'FAQPage',
  '@id': `${SITE_URL}/#faq`,
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.text },
  })),
};

export const pages: Record<'user' | 'studio' | 'privacy' | 'support', PageSeo> = {
  user: {
    path: '/',
    title: 'Tamareen – Book Pilates, Yoga & Boxing Classes in Beirut',
    ogTitle: 'Tamareen – Train your way in Beirut',
    description: 'Book pilates, reformer, yoga, boxing and dance classes at Beirut’s best boutique studios with one credit wallet. No memberships. Free on iPhone & Android.',
    jsonLd: [organization, website, app, faqPage],
  },
  studio: {
    path: '/partners/',
    title: 'Partner with Tamareen – Fill Your Studio’s Classes in Beirut',
    ogTitle: 'Grow your studio with Tamareen',
    description: 'List your pilates, yoga or fitness studio on Tamareen. Reach new members across Beirut and manage classes, check-ins and earnings from your partner dashboard.',
    jsonLd: [
      organization,
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/partners/#webpage`,
        url: `${SITE_URL}/partners/`,
        name: 'Partner with Tamareen',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'For studios', item: `${SITE_URL}/partners/` },
          ],
        },
      },
    ],
  },
  privacy: {
    path: '/privacy-policy/',
    title: 'Privacy Policy | Tamareen',
    ogTitle: 'Tamareen Privacy Policy',
    description: 'How Tamareen (JECG Ventures SAL) collects, uses and protects your information when you use the Tamareen fitness app and tamareen.app.',
    jsonLd: [organization],
  },
  support: {
    path: '/support/',
    title: 'Support | Tamareen',
    ogTitle: 'Tamareen Support',
    description: 'Contact Tamareen support for help with your account, bookings, payments or studio partnership.',
    jsonLd: [organization],
  },
};

/** /explore/ loads live classes in the browser; only its head is pre-rendered. */
export const explorePage: PageSeo = {
  path: '/explore/',
  title: 'What’s on – Fitness Classes & Events in Beirut | Tamareen',
  ogTitle: 'What’s on in Beirut on Tamareen',
  description: 'Upcoming pilates, yoga, boxing and dance classes and fitness events at boutique studios in Beirut. Book them in the Tamareen app.',
  jsonLd: [organization],
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const renderHead = (p: PageSeo): string => {
  const url = `${SITE_URL}${p.path}`;
  const img = `${SITE_URL}/brand/og-image.png`;
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': p.jsonLd }).replace(/</g, '\\u003c');
  return [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Tamareen" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(p.ogTitle)}" />`,
    `<meta property="og:description" content="${esc(p.description)}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Tamareen logo" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(p.ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(p.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<meta name="geo.region" content="LB-BA" />`,
    `<meta name="geo.placename" content="Beirut" />`,
    `<script type="application/ld+json">${ld}</script>`,
  ].join('\n    ');
};
