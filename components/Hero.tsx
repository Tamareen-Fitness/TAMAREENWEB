import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import StoreBadges from './StoreBadges';
import PhoneFrame from './PhoneFrame';
import Logo from './Logo';

const marqueeItems = ['PILATES', 'REFORMER', 'YOGA', 'LAGREE', 'BOXING', 'STRENGTH', 'DANCE', 'CARDIO', 'TRAMPOLINE'];

/** Day photo for SSR; swap to the night sky after sunset on the client (like the app's login band). */
const useDayNight = () => {
  const [night, setNight] = useState(false);
  useEffect(() => {
    const h = new Date().getHours();
    setNight(h < 6 || h >= 18);
  }, []);
  return night;
};

const Hero: React.FC = () => {
  const night = useDayNight();

  return (
    <section className="relative overflow-hidden bg-app-bg">
      {/* Day / night photo band at the top, like the app's login + home header */}
      <div className="relative h-[52vh] min-h-[380px] max-h-[560px] w-full">
        <img
          src={night ? '/app/hero-night.jpg' : '/app/hero-day.jpg'}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Darken slightly and fade into the page below */}
        <div className="absolute inset-0 bg-black/15" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-app-bg" />

        {/* Centred TAMAR≡N wordmark, settling in like the app's logo intro */}
        <div className="absolute inset-0 flex items-center justify-center px-6 pb-20">
          <Logo className="animate-brand-settle h-9 sm:h-11 md:h-14 w-auto drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]" />
        </div>
      </div>

      {/* Rounded 40pt panel overlapping the photo, holding the pitch */}
      <div className="relative -mt-14 md:-mt-20 rounded-t-panel bg-app-bg pt-10 md:pt-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid lg:grid-cols-[1.15fr_1fr] gap-12 lg:gap-8 items-center">
          {/* Copy */}
          <div className="animate-fade-up text-center lg:text-left">
            <div className="inline-flex items-center gap-2 mb-6 px-3.5 py-1.5 bg-white/[0.06] border border-white/10 rounded-full">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-app-lime opacity-75 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-app-lime" />
              </span>
              <span className="text-[11px] md:text-xs font-medium text-white tracking-wide">Now live on iOS &amp; Android · Beirut</span>
            </div>

            <h1 className="text-[52px] leading-[0.98] sm:text-7xl md:text-8xl lg:text-7xl xl:text-8xl font-bold tracking-[-0.03em] text-white mb-6">
              Train<br className="hidden lg:block" /> <span className="text-app-lime">your way.</span>
              <span className="sr-only"> Book pilates, yoga and boxing classes in Beirut with Tamareen</span>
            </h1>

            <p className="text-white/65 text-lg md:text-xl max-w-xl mx-auto lg:mx-0 mb-9 leading-relaxed">
              One credit wallet for Beirut's best boutique studios. Pilates, yoga, boxing and more — book in seconds, no memberships, no contracts.
            </p>

            <StoreBadges size="lg" align="start" className="justify-center lg:justify-start mb-9" />

            <div className="flex items-center justify-center lg:justify-start gap-6 text-sm text-white/45">
              <div className="flex items-center gap-2"><Star className="w-4 h-4 text-app-lime fill-current" /> Boutique studios across Beirut</div>
              <div className="hidden sm:block w-px h-4 bg-white/10" />
              <div className="hidden sm:block">Pay per class with credits</div>
            </div>
          </div>

          {/* Phone */}
          <div className="animate-fade-up [animation-delay:150ms] relative flex justify-center lg:justify-end pb-20 md:pb-28">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[620px] bg-[radial-gradient(circle_at_center,rgba(188,232,81,0.14)_0%,transparent_70%)]" />
            <div className="relative xl:mr-36 2xl:mr-28 w-[250px] md:w-[290px]">
              <PhoneFrame
                src="/screens/wallet.webp"
                alt="Tamareen app — wallet"
                className="absolute w-[82%] -right-[36%] top-[8%] rotate-[8deg] opacity-80 hidden xl:block"
              />
              <PhoneFrame
                src="/screens/home.webp"
                alt="Tamareen app — home screen"
                className="relative w-full rotate-[-3deg] hover:rotate-0 transition-transform duration-700"
                priority
              />
            </div>
          </div>
        </div>

        {/* Marquee */}
        <div className="w-full bg-app-lime py-3 md:py-4 overflow-hidden relative z-20 -rotate-1 border-y-4 border-app-bg -mt-10 md:-mt-16">
          <div className="flex animate-marquee whitespace-nowrap will-change-transform">
            {[...marqueeItems, ...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, i) => (
              <span key={i} className="text-xl md:text-3xl font-bold text-[#141414] mx-5 md:mx-9 tracking-tight uppercase">
                {item} <span className="opacity-40 ml-5 md:ml-9">✦</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
