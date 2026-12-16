import React from 'react';
import { Wallet, Users, Zap, MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { Reveal } from './Motion';

// A digit column that spins and lands on its number when the tile scrolls in.
const Digit: React.FC<{ final: string; speed: number }> = ({ final, speed }) => (
  <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden align-top">
    <span className="digit-strip absolute inset-x-0 top-0 flex flex-col" style={{ animationDuration: `${speed}s` }}>
      {[final, ...'0123456789'.replace(final, '').slice(0, 8), final].map((d, i) => (
        <span key={i} className="h-[1em] leading-none">{d}</span>
      ))}
    </span>
  </span>
);

/** Feature bento: real photos + bold type tiles. Same six features as before. */
const Features: React.FC = () => (
  <section id="features" className="py-16 md:py-24 bg-app-bg">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Reveal dir="skew" className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-14">
        <h2 className="section-title">
          Everything you need<br />to <span className="text-app-lime">stay active.</span>
        </h2>
        <p className="section-lead max-w-sm">
          We handle the logistics. You just show up and train.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:auto-rows-[260px]">
        {/* Train with friends — big photo tile */}
        <Reveal dir="left" className="group relative overflow-hidden rounded-sheet sm:col-span-2 lg:row-span-2 min-h-[360px] bg-[#141414]">
          <img src="/photos/highfive.jpg" alt="Two people high-fiving in a class" loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[50%_35%] opacity-90 scale-105 transition-transform duration-[1.2s] group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-app-lime px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#141414] mb-4">
              <Users className="h-3.5 w-3.5" /> Train with friends
            </span>
            <h3 className="display text-5xl md:text-6xl text-white">Bring<br />your crew.</h3>
            <p className="text-white/70 mt-3 max-w-sm">Every class has its own link. Send it to your friends and book the same session together.</p>
          </div>
        </Reveal>

        {/* One credit, any studio — lime tile */}
        <Reveal dir="up" delay={100} className="group relative overflow-hidden rounded-sheet bg-app-lime p-6 text-[#141414] min-h-[240px]">
          <span aria-hidden="true" className="display absolute -right-3 -bottom-10 text-[220px] leading-none text-[#141414]/10 transition-transform duration-700 group-hover:-translate-y-3">1</span>
          <Wallet className="h-7 w-7" />
          <h3 className="display text-3xl mt-8">One credit.<br />Any studio.</h3>
          <p className="text-[#141414]/70 text-sm mt-2 max-w-[220px] relative">One wallet for every gym and studio. Top up once, train anywhere.</p>
        </Reveal>

        {/* Book in seconds */}
        <Reveal dir="up" delay={200} className="group relative overflow-hidden rounded-sheet bg-[#141414] border border-white/[0.06] p-6 min-h-[240px]">
          <Zap className="h-7 w-7 text-app-lime fill-app-lime transition-transform duration-500 group-hover:scale-125 group-hover:-rotate-12" />
          <h3 className="display text-3xl text-white mt-8">Book in<br /><span className="text-app-lime">seconds.</span></h3>
          <p className="text-white/55 text-sm mt-2">Grab your spot with live availability.</p>
        </Reveal>

        {/* Fair check-ins — spinning code */}
        <Reveal dir="up" delay={150} className="relative overflow-hidden rounded-sheet bg-app-surface border border-white/[0.06] p-6 min-h-[240px]">
          <ShieldCheck className="h-7 w-7 text-app-lime" />
          <div className="display text-5xl text-white mt-6 tracking-[0.08em]" aria-label="A 5-digit check-in code">
            {['4', '8', '2', '1', '7'].map((d, i) => <Digit key={i} final={d} speed={0.7 + i * 0.18} />)}
          </div>
          <h3 className="display text-2xl text-white mt-4">Fair check-ins</h3>
          <p className="text-white/55 text-sm mt-1">A secure 5-digit code for every booking.</p>
        </Reveal>

        {/* Near you — radar */}
        <Reveal dir="up" delay={250} className="relative overflow-hidden rounded-sheet bg-app-surface border border-white/[0.06] p-6 min-h-[240px]">
          <div aria-hidden="true" className="absolute right-5 top-5 h-28 w-28">
            <span className="absolute inset-0 rounded-full border border-app-lime/25" />
            <span className="absolute inset-5 rounded-full border border-app-lime/25" />
            <span className="absolute inset-0 rounded-full bg-app-lime/20 animate-ping [animation-duration:2.4s]" />
            <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-app-lime" />
            <span className="absolute left-[18%] top-[24%] h-2 w-2 rounded-full bg-white/70" />
            <span className="absolute right-[14%] top-[58%] h-2 w-2 rounded-full bg-white/70" />
            <span className="absolute left-[40%] bottom-[8%] h-2 w-2 rounded-full bg-white/70" />
          </div>
          <MapPin className="h-7 w-7 text-app-lime" />
          <h3 className="display text-3xl text-white mt-20">Classes<br />near you.</h3>
          <p className="text-white/55 text-sm mt-2">Filter by area, rating, amenities and class type.</p>
        </Reveal>

        {/* Freedom to move — wide photo banner */}
        <Reveal dir="right" className="group relative overflow-hidden rounded-sheet sm:col-span-2 lg:col-span-4 lg:row-span-1 min-h-[260px] bg-[#141414]">
          <img src="/photos/mats.jpg" alt="Rolled-up yoga mats in a studio" loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-[50%_45%] opacity-80 transition-transform duration-[1.2s] group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/70 to-transparent" />
          <div className="relative h-full flex flex-col justify-center p-6 md:p-10">
            <h3 className="display text-[40px] min-[400px]:text-5xl md:text-6xl lg:text-7xl text-white">Yoga today.<br /><span className="text-app-lime">Boxing tomorrow.</span></h3>
            <p className="text-white/70 mt-4 max-w-md">Mix and match your workouts. No long-term lock-ins — just freedom to move.</p>
            <a href="#pricing" className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-app-lime hover:gap-2.5 transition-all">
              See credit packs <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

export default Features;
