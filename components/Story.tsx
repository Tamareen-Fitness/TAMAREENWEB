import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';

const steps = [
  { screen: '/screens/home.webp', alt: 'Tamareen app home screen with recommended fitness classes in Beirut', title: 'Find it.', body: 'Classes picked around your interests, across Beirut’s boutique studios.' },
  { screen: '/screens/search.webp', alt: 'Tamareen class search with a weekly calendar of classes at Beirut studios', title: 'Pick it.', body: 'Browse the whole week by day, class type and area, with live availability.' },
  { screen: '/screens/class.webp', alt: 'Tamareen class page with dates, studio map and Book button', title: 'Book it.', body: 'Choose a date and tap Book. You get a 5-digit code to check in.' },
  { screen: '/screens/wallet.webp', alt: 'Tamareen wallet with credit balance and credit packs', title: 'Top up.', body: 'One wallet for every studio. Buy a credit pack once, spend it anywhere.' },
];

/**
 * Scroll story: the phone stays pinned while you scroll; its screen and the copy
 * change step by step. Replaces the old "how it works" + "inside the app" sections.
 */
const Story: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length))));
  });
  const phoneScale = useTransform(scrollYProgress, [0, 0.12], [0.86, 1]);
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section id="how" ref={ref} className="relative bg-black" style={{ height: `${steps.length * 90 + 40}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="h-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid md:grid-cols-2 items-center gap-6 md:gap-12 pt-20 pb-8">
          {/* Copy */}
          <div className="order-2 md:order-1">
            <h2 className="text-white/50 text-sm md:text-base font-medium mb-3 md:mb-6">How to book a class in Beirut</h2>
            <div className="relative h-[150px] sm:h-[190px] md:h-[300px]">
              {steps.map((s, i) => (
                <div
                  key={s.title}
                  aria-hidden={i !== active}
                  className={`absolute inset-0 transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] ${
                    i === active ? 'opacity-100 translate-y-0' : i < active ? 'opacity-0 -translate-y-8' : 'opacity-0 translate-y-8'
                  }`}
                >
                  <h3 className="display text-white text-[64px] sm:text-[88px] md:text-[128px]">
                    <span className="text-app-lime">0{i + 1}</span> {s.title}
                  </h3>
                  <p className="mt-3 md:mt-5 text-white/65 text-base md:text-xl max-w-md leading-snug">{s.body}</p>
                </div>
              ))}
            </div>
            {/* progress */}
            <div className="mt-4 md:mt-10 flex items-center gap-4">
              <div className="relative h-[3px] w-40 md:w-56 rounded-full bg-white/15 overflow-hidden">
                <motion.span style={{ width: bar }} className="absolute inset-y-0 left-0 bg-app-lime" />
              </div>
              <span className="text-white/50 text-sm tabular-nums">0{active + 1} / 0{steps.length}</span>
            </div>
          </div>

          {/* Phone */}
          <div className="order-1 md:order-2 flex justify-center">
            <motion.div
              style={{ scale: phoneScale }}
              className="relative aspect-[1206/2622] h-[46svh] md:h-[78svh] max-h-[720px] rounded-[44px] bg-neutral-900 p-[7px] ring-1 ring-white/15 shadow-[0_40px_120px_-30px_rgba(188,232,81,0.35)]"
            >
              <div className="relative h-full w-full overflow-hidden rounded-[37px] bg-black">
                {steps.map((s, i) => (
                  <img
                    key={s.screen}
                    src={s.screen}
                    alt={s.alt}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] ${
                      i === active ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.04]'
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Story;
