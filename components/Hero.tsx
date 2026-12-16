import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import StoreBadges from './StoreBadges';
import { detectStore } from '../config/links';

const download = () => {
  const store = detectStore();
  if (store) { window.open(store, '_blank', 'noopener'); return; }
  document.getElementById('download')?.scrollIntoView({ behavior: 'smooth' });
};

/** Full-bleed photo, one huge headline, two calm buttons. */
const Hero: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-black">
      <motion.div style={{ y: photoY }} className="absolute inset-0">
        <img
          src="/photos/motion.jpg"
          alt="Group fitness class in motion at a boutique studio"
          aria-hidden="true"
          className="h-full w-full object-cover object-[60%_center] opacity-80 animate-kenburns"
          fetchPriority="high"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/50" />

      <motion.div style={{ y: copyY, opacity: copyOpacity }} className="relative z-10 h-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 flex flex-col justify-end pb-14 md:pb-20">
        <h1 className="display text-white text-[19vw] sm:text-[15vw] lg:text-[176px] xl:text-[200px]">
          <span className="line-mask"><span style={{ animationDelay: '0.1s' }}>One app.</span></span>{' '}
          <span className="line-mask"><span className="text-app-lime" style={{ animationDelay: '0.22s' }}>Every studio.</span></span>
          <span className="sr-only"> Book pilates, yoga and boxing classes in Beirut with Tamareen</span>
        </h1>

        <div className="mt-6 md:mt-8 flex flex-col md:flex-row md:items-end md:justify-between gap-7 animate-fade-up [animation-delay:500ms]">
          <p className="text-white/80 text-lg md:text-xl max-w-md leading-snug">
            One credit wallet for Beirut's best boutique studios. Book any class in seconds. No memberships.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <button onClick={download} className="rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-black transition-colors hover:bg-app-lime">
              Get the app
            </button>
            <a href="#how" className="inline-flex items-center gap-1 text-[15px] font-semibold text-white hover:text-app-lime transition-colors">
              See how it works <ChevronRight className="h-4 w-4" />
            </a>
            <a href="/explore/" className="inline-flex items-center gap-1 text-[15px] font-semibold text-app-lime hover:text-white transition-colors">
              See what's on in Beirut <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </div>
        <StoreBadges className="mt-8 hidden md:flex animate-fade-up [animation-delay:700ms]" />
      </motion.div>
    </section>
  );
};

export default Hero;
