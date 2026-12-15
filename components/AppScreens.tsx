import React from 'react';
import PhoneFrame from './PhoneFrame';

const screens = [
  { src: '/screens/home.webp', title: 'Discover', desc: 'Classes picked around your interests, featured by Tamareen.' },
  { src: '/screens/map.webp', title: 'Explore the map', desc: 'See partner studios near you across Beirut.' },
  { src: '/screens/bookings.webp', title: 'Your bookings', desc: 'Every class in one place. Your check-in code appears 1h before.' },
  { src: '/screens/wallet.webp', title: 'One wallet', desc: 'Top up credits in a tap and spend them at any studio.' },
];

const AppScreens: React.FC = () => (
  <section id="app" className="py-14 md:py-20 bg-app-bg relative overflow-hidden">
    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[1100px] h-[600px] bg-[radial-gradient(ellipse_at_center,rgba(188,232,81,0.08)_0%,transparent_65%)] pointer-events-none" />
    <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative">
      <div className="text-center max-w-2xl mx-auto mb-10 md:mb-12">
        <span className="text-app-lime font-medium tracking-tight text-sm">Inside the app</span>
        <h2 className="mt-3 text-4xl md:text-6xl font-semibold text-white tracking-tight leading-[1.02]">
          Built for the way <span className="text-app-lime">you move.</span>
        </h2>
      </div>

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-4 -mx-5 px-5 scrollbar-hide md:grid md:grid-cols-4 md:gap-6 md:mx-0 md:px-0 md:overflow-visible">
        {screens.map((s, i) => (
          <div key={s.title} className={`flex-shrink-0 w-[62vw] max-w-[260px] md:w-auto md:max-w-none snap-center ${i % 2 === 1 ? 'md:translate-y-10' : ''}`}>
            <PhoneFrame src={s.src} alt={`Tamareen app — ${s.title}`} className="w-full" />
            <div className="mt-6 text-center md:text-left">
              <h3 className="text-white font-semibold text-lg tracking-tight">{s.title}</h3>
              <p className="text-white/55 text-sm leading-relaxed mt-1">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default AppScreens;
