// Building blocks for the class and studio pages, copied from the app's screens
// (tamareen-mobile release-2.3.0-b43: Screens/ClassDetails, Screens/GymDetails,
// Components/Cards/GymCard). Sizes are the app's, at a 375px-wide phone.
import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, Share, ChevronRight, Wifi, Lock, ShowerHead, Car, Droplets, Bath, Coffee, Shirt,
  Dumbbell, Snowflake, Accessibility, Baby, Sparkles, Check,
} from 'lucide-react';
import Logo from '../Logo';
import { Studio, studioImage, openLabel, sized, retryOriginal } from '../../config/api';
import { rectButton } from './BookButton';

/**
 * Photo header: swipe through every photo, small dots under them, round back and
 * share buttons on top. With no photo, the Tamareen logo on charcoal (the app shows
 * the studio logo or its first letter).
 */
export const PhotoHeader: React.FC<{
  photos: string[];
  alt: string;
  ratio: 'studio' | 'class';
  backHref: string;
  backLabel: string;
  shareTitle: string;
  /** The short address to share (/c/<code> or /<short name>); the current page if absent. */
  sharePath?: string;
}> = ({ photos, alt, ratio, backHref, backLabel, shareTitle, sharePath }) => {
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState<string[]>([]);
  const shown = photos.filter((p) => !broken.includes(p));
  const strip = useRef<HTMLDivElement>(null);
  // The app: studio header 260pt, class header 300pt tall, on a 375pt-wide phone.
  const aspect = ratio === 'studio' ? 'aspect-[375/260]' : 'aspect-[375/300]';
  // Computers: one big photo and up to 4 small ones beside it, like Airbnb.
  const collage = shown.slice(0, 5);
  const desktop = collage.length >= 3 ? (
    <div className="absolute inset-0 hidden lg:grid grid-cols-4 grid-rows-2 gap-2">
      {collage.map((src, i) => (
        <img
          key={src}
          src={sized(src, i === 0 ? 1200 : 480) || src}
          alt={i === 0 ? alt : ''}
          onError={(e) => { if (!retryOriginal(e.currentTarget)) setBroken((b) => [...b, src]); }}
          className={`h-full w-full object-cover ${i === 0 ? 'col-span-2 row-span-2' : ''} ${
            collage.length === 3 && i > 0 ? 'col-span-2' : ''
          } ${collage.length === 4 && i === 3 ? 'col-span-2' : ''}`}
          loading="eager"
        />
      ))}
    </div>
  ) : null;
  return (
    <div className={`relative ${aspect} ${desktop ? 'lg:aspect-auto lg:h-[440px]' : 'lg:aspect-[16/9]'} w-full overflow-hidden bg-[#2a2a2a] lg:rounded-[28px]`}>
      {desktop}
      {shown.length > 0 ? (
        <div
          ref={strip}
          tabIndex={0}
          role="region"
          aria-label={`Photos of ${alt}`}
          className={`absolute inset-0 flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${desktop ? 'lg:hidden' : ''}`}
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
          }}
        >
          {shown.map((src, i) => (
            <img
              key={src}
              src={sized(src, 800) || src}
              alt={i === 0 ? alt : ''}
              onError={(e) => { if (!retryOriginal(e.currentTarget)) setBroken((b) => [...b, src]); }}
              className="h-full w-full shrink-0 snap-center object-cover"
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          ))}
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center pt-10" role="img" aria-label={alt}>
          <Logo variant="icon" className="w-24 h-auto" />
        </div>
      )}
      {shown.length > 1 && (
        <div className={`pointer-events-none absolute inset-x-0 bottom-[54px] flex justify-center gap-1.5 lg:bottom-5 ${desktop ? 'lg:hidden' : ''}`}>
          {shown.map((src, i) => (
            <span key={src} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-[18px] bg-white' : 'w-1.5 bg-white/50'}`} />
          ))}
        </div>
      )}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-4">
        <a href={backHref} aria-label={backLabel} className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
          <ArrowLeft className="h-[18px] w-[18px] text-white" />
        </a>
        <ShareButton title={shareTitle} path={sharePath} />
      </div>
    </div>
  );
};

/** Share like the app: the phone's share sheet, or copy the link on a computer. */
const ShareButton: React.FC<{ title: string; path?: string }> = ({ title, path }) => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const t = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(t);
  }, [copied]);
  const onShare = async () => {
    const url = path ? `https://tamareen.app${path}` : window.location.href.split('#')[0];
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* closed the share sheet */
    }
  };
  return (
    <div className="relative">
      <button type="button" onClick={onShare} aria-label="Share" className="flex h-10 w-10 items-center justify-center rounded-full bg-black/45 backdrop-blur">
        <Share className="h-[18px] w-[18px] text-white" />
      </button>
      {copied && (
        <span className="absolute right-0 top-12 whitespace-nowrap rounded-full bg-black/80 px-3 py-1.5 text-[13px] text-white">Link copied</span>
      )}
    </div>
  );
};

/** The page that slides over the photo's lower edge, both top corners round (40). */
export const PageSheet: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative z-10 -mt-10 rounded-t-[40px] bg-app-bg px-5 pt-[26px] lg:mt-0 lg:rounded-none lg:bg-transparent lg:px-0 lg:pt-9 lg:[&_p]:text-[17px] lg:[&_p]:leading-7">{children}</div>
);

/** Lime eyebrow over the title, like What's on ("STUDIO · ACHRAFIEH"). */
export const Eyebrow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#B4E443] lg:text-[14px]">{children}</p>
);

/** Anton capitals, as on What's on. */
export const PageTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h1 className="font-anton text-[44px] font-normal uppercase leading-[0.95] tracking-[0.2px] text-[#f5f5f3] [overflow-wrap:anywhere] lg:text-[72px] lg:leading-[0.9]">{children}</h1>
);

/** Grey line under the title: "Achrafieh · Open", "Test Studio A · Achrafieh". */
export const PlaceLine: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mt-3 text-[17px] text-[#c2c2be] lg:mt-4 lg:!text-[19px]">{children}</p>
);

export const SectionLabel: React.FC<{ children: React.ReactNode; first?: boolean }> = ({ children }) => (
  <h2 className="mb-3 mt-10 font-anton text-[32px] font-normal uppercase leading-none text-[#f5f5f3] lg:mb-5 lg:mt-14 lg:border-t lg:border-[#3a393c] lg:pt-10 lg:text-[44px]">{children}</h2>
);

/** Paragraph cut at 5 lines with "Read more", like the app's About. */
export const ReadMore: React.FC<{ text: string }> = ({ text }) => {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 2);
  }, [text]);
  return (
    <>
      <p ref={ref} className={`whitespace-pre-line text-[16px] leading-6 text-white/90 ${open ? '' : 'line-clamp-5'}`}>{text}</p>
      {long && !open && (
        <button type="button" onClick={() => setOpen(true)} className="mt-2 text-[15px] font-medium text-white">Read more</button>
      )}
    </>
  );
};

const mapsUrl = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

/**
 * OpenStreetMap map pictures (Google's need a paid key) laid around the pin: plain
 * images, so the map shows in every browser, darkened to match the page.
 */
const MAP_ZOOM = 15;
const GOOGLE_EMBED_KEY = String(import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY || '');

/** Google's free embedded map (English names), centred on the studio, no Google pin or card. */
const GoogleMap: React.FC<{ lat: number; lng: number; area: string }> = ({ lat, lng, area }) => (
  <iframe
    title={`Map of ${area}`}
    src={`https://www.google.com/maps/embed/v1/view?key=${encodeURIComponent(GOOGLE_EMBED_KEY)}&center=${lat},${lng}&zoom=16&language=en&region=LB`}
    className="pointer-events-none absolute inset-0 h-full w-full border-0"
    loading="eager"
    referrerPolicy="strict-origin-when-cross-origin"
    tabIndex={-1}
  />
);
const OsmTiles: React.FC<{ lat: number; lng: number }> = ({ lat, lng }) => {
  const n = 2 ** MAP_ZOOM;
  const x = ((lng + 180) / 360) * n;
  const r = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
  const cx = Math.floor(x);
  const cy = Math.floor(y);
  const ox = (x - cx) * 256;
  const oy = (y - cy) * 256;
  const tiles: { dx: number; dy: number }[] = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) tiles.push({ dx, dy });
  return (
    <div className="absolute inset-0 [filter:invert(92%)_hue-rotate(180deg)_brightness(0.95)_contrast(0.9)]" aria-hidden="true">
      {tiles.map(({ dx, dy }) => (
        <img
          key={`${dx},${dy}`}
          src={`https://tile.openstreetmap.org/${MAP_ZOOM}/${(cx + dx + n) % n}/${cy + dy}.png`}
          alt=""
          width={256}
          height={256}
          loading="lazy"
          className="absolute max-w-none"
          style={{ left: `calc(50% + ${dx * 256 - ox}px)`, top: `calc(50% + ${dy * 256 - oy}px)` }}
        />
      ))}
    </div>
  );
};

/** Map with the area and a Directions button under it (tap anywhere for Google Maps). */
export const MapCard: React.FC<{ lat: number; lng: number; area: string; className?: string }> = ({ lat, lng, area, className = '' }) => {
  const href = mapsUrl(lat, lng);
  return (
    <div className={`overflow-hidden rounded-[18px] bg-white/[0.06] ${className}`}>
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Map of ${area}: open directions`} className="relative block h-[150px] overflow-hidden lg:h-[260px]">
        {GOOGLE_EMBED_KEY ? <GoogleMap lat={lat} lng={lng} area={area} /> : <OsmTiles lat={lat} lng={lng} />}
        <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#1c1c1c] bg-app-lime shadow-[0_0_0_6px_rgba(171,226,37,0.25)]" />
        {!GOOGLE_EMBED_KEY && <span className="absolute bottom-1 right-2 text-[10px] text-white/50">© OpenStreetMap</span>}
      </a>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="min-w-0 flex-1 truncate text-[16px] font-medium text-white">{area}</span>
        <a href={href} target="_blank" rel="noopener noreferrer" className="rounded-[18px] bg-white/[0.12] px-4 py-[9px] text-[15px] font-semibold text-white">
          Directions
        </a>
      </div>
    </div>
  );
};

/** The app's amenity icons (Components/AmenityIcon), matched on the name. */
const amenityIcon = (name: string) => {
  const k = name.toLowerCase().replace(/[^a-z]/g, '');
  if (k.includes('wifi')) return Wifi;
  if (k.includes('locker')) return Lock;
  if (k.includes('shower')) return ShowerHead;
  if (k.includes('towel')) return Bath;
  if (k.includes('park')) return Car;
  if (k.includes('water')) return Droplets;
  if (k.includes('mat')) return Sparkles;
  if (k.includes('snack') || k.includes('coffee') || k.includes('cafe')) return Coffee;
  if (k.includes('changing') || k.includes('dress')) return Shirt;
  if (k.includes('equipment') || k.includes('weight')) return Dumbbell;
  if (k.includes('air') || k.includes('ac')) return Snowflake;
  if (k.includes('access')) return Accessibility;
  if (k.includes('kid') || k.includes('child')) return Baby;
  return Check;
};

// The app's order: Wifi, Lockers, Yoga Mats, Towels, Water Station, Snacks, then A-Z.
const AMENITY_ORDER = ['wifi', 'lockers', 'yogamats', 'towels', 'waterstation', 'snacks'];
const amenityKey = (n: string) => n.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');

export const sortAmenities = (names: string[]) =>
  [...new Set(names.filter(Boolean))].sort((a, b) => {
    const ia = AMENITY_ORDER.indexOf(amenityKey(a));
    const ib = AMENITY_ORDER.indexOf(amenityKey(b));
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
  });

/** "At the studio": two columns, icon and name. */
export const AmenityGrid: React.FC<{ names: string[] }> = ({ names }) => (
  <ul className="grid grid-cols-2 gap-y-3.5">
    {names.map((n) => {
      const Icon = amenityIcon(n);
      return (
        <li key={n} className="flex min-w-0 items-center gap-2.5 pr-2.5">
          <Icon className="h-5 w-5 shrink-0 text-white/85" strokeWidth={1.75} />
          <span className="truncate text-[16px] text-white/90">{n}</span>
        </li>
      );
    })}
  </ul>
);

/** Row with a round photo (or first letter), a name, a grey line and a chevron. */
export const ListRow: React.FC<{ href: string; image?: string | null; title: string; sub?: string }> = ({ href, image, title, sub }) => (
  <a href={href} className="flex items-center gap-3.5 border-y border-white/[0.14] py-3.5">
    {image ? (
      <img src={sized(image, 240) || image} alt="" loading="lazy" onError={(e) => { retryOriginal(e.currentTarget); }} className="h-[46px] w-[46px] shrink-0 rounded-full bg-[#2a2a2a] object-cover" />
    ) : (
      <span className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-white/[0.14] text-[18px] font-semibold text-white">
        {(title || 'S').charAt(0).toUpperCase()}
      </span>
    )}
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[17px] font-medium text-white">{title}</span>
      {sub && <span className="mt-0.5 block truncate text-[14px] text-white/60">{sub}</span>}
    </span>
    <ChevronRight className="h-4 w-4 shrink-0 text-white/60" />
  </a>
);

/** Cards that scroll sideways from edge to edge (Similar studios / classes). */
export const SideScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">{children}</div>
);

/** The app's compact studio card: photo, name, "Area · ● Open". */
export const StudioCard: React.FC<{ studio: Studio }> = ({ studio }) => {
  const status = openLabel(studio);
  const img = studioImage(studio);
  return (
    <a href={`/gym/${encodeURIComponent(studio.uuid)}`} className="w-[210px] shrink-0 overflow-hidden rounded-[18px] bg-app-card">
      {img ? (
        <img src={sized(img, 480) || img} alt="" className="h-[120px] w-full object-cover" loading="lazy" onError={(e) => { retryOriginal(e.currentTarget); }} />
      ) : (
        <span className="flex h-[120px] w-full items-center justify-center bg-[#2a2a2a]"><Logo variant="icon" className="h-auto w-10 opacity-40" /></span>
      )}
      <span className="block px-3.5 pb-3.5 pt-3">
        <span className="mb-1 block truncate text-[16px] font-semibold text-white">{studio.name}</span>
        <span className="flex items-center text-[13px] text-white/65">
          <span className="truncate">{studio.area || ''}</span>
          {status && (
            <>
              {studio.area ? <span className="px-1">·</span> : null}
              <span className={`mr-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${status === 'Open' ? 'bg-[#4CD964]' : 'bg-[#FF8F90]'}`} />
              {status}
            </>
          )}
        </span>
      </span>
    </a>
  );
};

/** "Something wrong on this page? Tell us" at the end, like the app. */
export const ReportLine: React.FC = () => (
  <p className="mt-[30px] text-center text-[14px] text-white/50">
    Something wrong on this page? <a href="/support/" className="text-white underline">Tell us</a>
  </p>
);

/** The app's bottom bar: surface colour, both top corners round (34). */
export const FixedBar: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="fixed inset-x-0 bottom-0 z-[80] rounded-t-[34px] bg-app-card pb-[env(safe-area-inset-bottom)] font-outfit lg:static lg:rounded-[28px] lg:border lg:border-white/[0.08] lg:pb-0">
    <div className="mx-auto max-w-2xl px-5 py-3.5 lg:p-6">{children}</div>
  </div>
);

/** Full-width white button in the bar ("View schedule"). */
export const BarButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className={`${rectButton('bar')} w-full active:opacity-90`}>{children}</button>
);
