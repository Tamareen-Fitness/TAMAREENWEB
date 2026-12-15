import React from 'react';
import { CalendarCheck, Wallet, Map, Activity, ShieldCheck, Zap, Share2 } from 'lucide-react';

const featuresList = [
  {
    icon: Wallet,
    title: "One Credit. Any Studio.",
    description: "One credit wallet for all gyms and studios. Buy credits once — train anywhere.",
    large: false
  },
  {
    icon: Share2,
    title: "Train With Friends",
    description: "Every class has its own link. Send it to your crew and book the same session together.",
    large: false
  },
  {
    icon: CalendarCheck,
    title: "Book in Seconds",
    description: "Secure your spot instantly with real-time class availability.",
    large: false
  },
  {
    icon: Map,
    title: "Find Classes Near You",
    description: "Find studios around you. Filter by location, rating, amenities, and class type.",
    large: false
  },
  {
    icon: ShieldCheck,
    title: "Fair & Secure Attendance",
    description: "Every booking generates a secure 5-digit attendance code for safe and fair check-ins.",
    large: false
  },
  {
    icon: Zap,
    title: "Freedom to Move",
    description: "Mix and match workouts. Yoga today, boxing tomorrow. No long-term lock-ins.",
    large: false
  }
];

const Features: React.FC = () => {
  return (
    <section id="features" className="py-14 md:py-20 bg-app-bg relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-end justify-between mb-8 md:mb-12 gap-6 md:gap-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-app-lime fill-current" />
                <span className="text-app-lime font-medium tracking-tight text-sm">Why Tamareen?</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-semibold text-white leading-[1.02] tracking-tight">
              Everything you need <br/> to stay active.
            </h2>
          </div>
          <p className="text-white/55 text-lg max-w-sm">
            We simplify the fitness experience so you can focus on your workout — not the logistics.
          </p>
        </div>

        {/* Mobile: Horizontal Scroll | Desktop: Grid */}
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:pb-0 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
            {featuresList.map((feature, index) => (
              <div 
                key={index}
                className="flex-shrink-0 w-[85vw] md:w-auto snap-center col-span-1 p-6 md:p-8 bg-app-surface rounded-sheet border border-white/[0.06] relative overflow-hidden group hover:border-app-lime/30 transition-all md:hover:translate-y-[-5px]"
              >
                <div className="w-12 h-12 md:w-14 md:h-14 bg-white/[0.05] rounded-2xl flex items-center justify-center mb-6 text-app-lime border border-white/[0.06] group-hover:bg-app-lime group-hover:text-[#141414] transition-colors duration-300">
                    <feature.icon className="w-6 h-6 md:w-7 md:h-7" />
                </div>
                <h3 className="text-lg md:text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-white/55 text-sm leading-relaxed">{feature.description}</p>

                {/* Decorative glow */}
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-app-lime/5 rounded-full blur-2xl group-hover:bg-app-lime/10 transition-colors"></div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default Features;