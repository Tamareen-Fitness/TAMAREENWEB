import React from 'react';
import { ArrowRight, Info } from 'lucide-react';
import { PricingTierProps } from '../types';
import { detectStore } from '../config/links';
import { Reveal, CountUp } from './Motion';

const getPackage = () => {
  const store = detectStore();
  if (store) { window.open(store, '_blank', 'noopener'); return; }
  document.getElementById('download')?.scrollIntoView({ behavior: 'smooth' });
};

const tiers: (PricingTierProps & { credits: number; bonus?: string; blurb: string })[] = [
  { name: 'Spark', price: '$19.99', credits: 40, blurb: 'A great way to start', features: [], ctaText: 'Get Spark' },
  { name: 'Flow', price: '$49.99', credits: 105, bonus: '5 credits on us', blurb: 'Your go-to pack for your weekly classes.', features: [], highlight: true, ctaText: 'Get Flow' },
  { name: 'Pulse', price: '$99.99', credits: 220, bonus: '20 credits on us', blurb: 'For the regulars — keep your week moving, at any studio.', features: [], ctaText: 'Get Pulse' },
];

const Pricing: React.FC = () => (
  <section id="pricing" className="py-20 md:py-32 bg-white text-black relative overflow-hidden">
    <span aria-hidden="true" className="display absolute -bottom-10 right-0 text-[26vw] leading-none text-black/[0.035] select-none whitespace-nowrap">Credits</span>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <Reveal dir="skew" className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
        <h2 className="section-title !text-black">
          Top up.<br />Train.<span className="sr-only"> Tamareen credit pack prices</span>
        </h2>
        <p className="text-lg leading-relaxed text-black/55 max-w-sm md:text-right">
          Simple credit packs, bought in the app. No memberships, no hidden fees.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-y-10 gap-x-5 items-end mb-12">
        {tiers.map((t, i) => {
          const hi = !!t.highlight;
          return (
            <Reveal key={t.name} dir="up" delay={i * 130} className="flex">
            <div
              className={`group relative w-full flex flex-col p-7 rounded-sheet transition-transform duration-300 hover:-translate-y-2 ${
                hi ? 'bg-black text-white md:-translate-y-5 md:hover:-translate-y-7 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]'
                   : 'bg-[#f5f5f7] text-black'
              }`}
            >
              {hi && (
                <span className="absolute -top-4 right-6 rotate-3 bg-app-lime text-black text-xs font-bold uppercase tracking-[0.14em] px-4 py-2 rounded-full shadow-xl">
                  Most popular
                </span>
              )}
              <div className="flex items-baseline justify-between">
                <h3 className="display text-3xl">{t.name}</h3>
                <span className="text-lg font-semibold">{t.price}</span>
              </div>

              <div className="mt-6 mb-1 flex items-end gap-3">
                <CountUp to={t.credits} className="display text-[96px] md:text-[112px] leading-[0.8]" />
                <span className={`pb-2 text-sm font-semibold uppercase tracking-[0.14em] ${hi ? 'text-white/60' : 'text-black/45'}`}>credits</span>
              </div>
              <p className={`h-6 text-sm font-semibold ${hi ? 'text-app-lime' : 'text-black'}`}>{t.bonus ?? ''}</p>
              <p className={`text-sm leading-snug mt-3 mb-7 min-h-[40px] ${hi ? 'text-white/60' : 'text-black/55'}`}>{t.blurb}</p>

              <button
                onClick={getPackage}
                className={`w-full py-3.5 rounded-full font-semibold text-sm tracking-tight transition-all flex items-center justify-center gap-2 mt-auto ${
                  hi ? 'bg-app-lime text-black hover:bg-white' : 'bg-black text-white hover:bg-app-lime hover:text-black'
                }`}
              >
                {t.ctaText} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal dir="up" className="bg-[#f5f5f7] rounded-sheet p-6 flex flex-col md:flex-row items-center justify-center gap-4 text-center md:text-left max-w-4xl mx-auto">
        <div className="bg-black p-3 rounded-full">
          <Info className="w-6 h-6 text-app-lime" />
        </div>
        <div>
          <p className="text-black text-base font-semibold mb-1">
            Good to know: <span className="underline decoration-app-lime decoration-[3px] underline-offset-4">Classes are 30–60 credits</span>
          </p>
          <p className="text-black/55 text-sm">
            Each class has a unique credit value based on the studio, time, and class type. You decide how to spend them.
          </p>
        </div>
      </Reveal>
    </div>
  </section>
);

export default Pricing;
