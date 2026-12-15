import React from 'react';
import { Search, CalendarClock, Wallet, KeyRound } from 'lucide-react';

const steps = [
  { icon: Search, title: 'Search', desc: 'Find classes by type, area and time.' },
  { icon: CalendarClock, title: 'Pick a time', desc: 'Live availability at every studio.' },
  { icon: Wallet, title: 'Book with credits', desc: 'One tap, straight from your wallet.' },
  { icon: KeyRound, title: 'Show your code', desc: 'A 5-digit code to check in.' },
];

const HowItWorks: React.FC = () => (
  <section id="how" className="pt-16 pb-12 md:pt-20 md:pb-14 bg-app-bg">
    <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2 md:gap-8 mb-7">
        <h2 className="text-3xl md:text-4xl font-semibold text-white tracking-tight leading-[1.1]">
          From scroll to sweat in <span className="text-app-lime">four taps.</span>
        </h2>
        <p className="text-white/55 text-sm md:text-base">How booking a class on Tamareen works.</p>
      </div>

      <ol className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((s, i) => (
          <li key={s.title} className="relative flex flex-col sm:flex-row items-start gap-3 sm:gap-3.5 p-4 md:p-5 rounded-sheet bg-app-surface border border-white/[0.06] hover:border-app-lime/40 transition-colors">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-2xl bg-app-lime text-[#141414] flex items-center justify-center">
              <s.icon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-white font-semibold text-[15px] md:text-base leading-tight">
                <span className="text-white/40 font-medium mr-1.5">{i + 1}.</span>{s.title}
              </h3>
              <p className="text-white/55 text-xs md:text-sm leading-snug mt-1">{s.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default HowItWorks;
