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
  description: 'Tamareen is a fitness class booking app for Beirut, Lebanon: one credit wallet for boutique pilates, reformer, yoga, dance and cycling studios.',
  slogan: 'One app. Every studio.',
  areaServed: { '@type': 'City', name: 'Beirut', containedInPlace: { '@type': 'Country', name: 'Lebanon' } },
  knowsAbout: ['Pilates', 'Reformer pilates', 'Yoga', 'Dance classes', 'Indoor cycling', 'Strength training', 'HIIT', 'Boutique fitness studios in Beirut'],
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
  description: 'Book pilates, reformer, yoga, dance and cycling classes at boutique studios in Beirut with one credit wallet. No memberships, no contracts.',
  url: `${SITE_URL}/`,
  installUrl: [APP_STORE_URL, PLAY_STORE_URL],
  downloadUrl: [APP_STORE_URL, PLAY_STORE_URL],
  image: `${SITE_URL}/screens/home.webp`,
  screenshot: ['home', 'search', 'class', 'wallet'].map((s) => `${SITE_URL}/screens/${s}.webp`),
  publisher: { '@id': `${SITE_URL}/#organization` },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  areaServed: { '@type': 'City', name: 'Beirut' },
};

/** In-app credit packs (same numbers as the Pricing section). */
const creditPacks = {
  '@type': 'OfferCatalog',
  '@id': `${SITE_URL}/#credit-packs`,
  name: 'Tamareen credit packs',
  itemListElement: [
    ['Spark', '19.99', 40],
    ['Flow', '49.99', 105],
    ['Pulse', '99.99', 220],
  ].map(([name, price, credits]) => ({
    '@type': 'Offer',
    name: `${name} – ${credits} credits`,
    price,
    priceCurrency: 'USD',
    description: `${credits} Tamareen credits to book fitness classes at any partner studio in Beirut.`,
    seller: { '@id': `${SITE_URL}/#organization` },
  })),
};

/** The four steps of the "How to book a class in Beirut" story. */
const howTo = {
  '@type': 'HowTo',
  '@id': `${SITE_URL}/#how`,
  name: 'How to book a fitness class in Beirut with Tamareen',
  tool: { '@type': 'HowToTool', name: 'Tamareen app (iPhone or Android)' },
  step: [
    ['Find a class', 'Open Tamareen and browse classes picked around your interests at boutique studios across Beirut.', 'home'],
    ['Pick a day and time', 'Browse the week by day, class type and area, with live availability.', 'search'],
    ['Book it', 'Choose a date and tap Book. Credits come from your wallet and you get a 5-digit check-in code.', 'class'],
    ['Top up credits', 'Buy a credit pack once and spend it at any partner studio. No membership.', 'wallet'],
  ].map(([name, text, img], i) => ({
    '@type': 'HowToStep', position: i + 1, name, text, image: `${SITE_URL}/screens/${img}.webp`,
  })),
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

export const pages: Record<'user' | 'studio' | 'privacy' | 'support' | 'deleteAccount', PageSeo> = {
  user: {
    path: '/',
    title: 'Tamareen – Book Pilates, Yoga & Dance Classes in Beirut',
    ogTitle: 'Tamareen – One app. Every studio in Beirut.',
    description: 'Book pilates, reformer, yoga, dance and cycling classes at Beirut’s best boutique studios with one credit wallet. No memberships. Free on iPhone & Android.',
    jsonLd: [organization, website, app, creditPacks, howTo, faqPage],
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
  deleteAccount: {
    path: '/delete-account/',
    title: 'Delete Your Account | Tamareen',
    ogTitle: 'Delete your Tamareen account',
    description: 'How to ask Tamareen (JECG Ventures SAL) to delete your account and personal data, what is deleted and what may be kept.',
    jsonLd: [organization],
  },
};

/** /explore/ loads live classes in the browser; only its head is pre-rendered. */
export const explorePage: PageSeo = {
  path: '/explore/',
  title: 'What’s on – Fitness Classes & Events in Beirut | Tamareen',
  ogTitle: 'What’s on in Beirut on Tamareen',
  description: 'Upcoming pilates, yoga, dance and cycling classes and fitness events at boutique studios in Beirut. Book them in the Tamareen app.',
  jsonLd: [organization, website],
};

/** Static intro written into /explore/ so crawlers see real text before the live list loads. */
export const exploreIntroHtml = `<main style="max-width:72rem;margin:0 auto;padding:7rem 1.25rem 2rem;color:#fff;font-family:Outfit,system-ui,sans-serif">
  <h1>What's on in Beirut</h1>
  <p>Upcoming pilates, reformer, yoga, dance and cycling classes and fitness events at boutique studios in Beirut. Book them with credits in the Tamareen app, free on iPhone and Android.</p>
  <p><a href="/" style="color:#BCE851">How Tamareen works</a> · <a href="/partners/" style="color:#BCE851">For studios</a></p>
</main>`;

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
