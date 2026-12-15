import React from 'react';
import { Check, ArrowRight, Info } from 'lucide-react';
import { PricingTierProps } from '../types';
import { detectStore } from '../config/links';

const getPackage = () => {
  const store = detectStore();
  if (store) { window.open(store, '_blank', 'noopener'); return; }
  document.getElementById('download')?.scrollIntoView({ behavior: 'smooth' });
};

const tiers: PricingTierProps[] = [
  {
    name: 'Spark',
    price: '$19.99',
    features: [
      '40 Credits',
      'A great way to start',
    ],
    ctaText: 'Get Spark',
  },
  {
    name: 'Flow',
    price: '$49.99',
    features: [
      '105 Credits',
      '5 credits on us',
      'Your go-to pack for your weekly classes.',
    ],
    highlight: true,
    ctaText: 'Get Flow',
  },
  {
    name: 'Pulse',
    price: '$99.99',
    features: [
      '220 Credits',
      '20 credits on us',
      'For the regulars — keep your week moving, at any studio.',
    ],
    ctaText: 'Get Pulse',
  },
];

const Pricing: React.FC = () => {
  return (
    <section id="pricing" className="py-14 md:py-20 bg-app-bg border-t border-white/5 relative overflow-hidden">
       {/* Decorative gradient - Optimized */}
       <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(188,232,81,0.06)_0%,transparent_70%)] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
                <span className="text-app-lime font-medium tracking-tight text-sm mb-2 block">Pricing &amp; packages</span>
                <h2 className="text-5xl md:text-7xl font-semibold text-white tracking-tight leading-[1.02]">
                    Top up <br/> <span className="text-app-lime">&amp; train.</span>
                </h2>
            </div>
            <p className="text-white/55 text-lg max-w-sm text-right md:text-right text-left">
                Simple credit packs, bought in the app. No memberships, no hidden fees.
            </p>
        </div>

        {/* Pricing Grid - Standard Order */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-12 gap-x-6 items-end mb-16">
          {tiers.map((tier, index) => (
            <div
              key={index}
              className={`relative flex flex-col p-6 rounded-sheet transition-all duration-300 ${
                tier.highlight
                  ? 'bg-app-lime text-[#141414] shadow-[0_0_50px_-10px_rgba(188,232,81,0.4)] transform md:-translate-y-4 z-10'
                  : 'bg-app-surface border border-white/10 text-white hover:border-white/20'
              }`}
            >
              {/* MOST POPULAR TAG */}
               {tier.highlight && (
                   <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-[#141414] text-white text-[11px] font-semibold tracking-tight px-4 py-2 rounded-full shadow-xl z-20 whitespace-nowrap">
                       Most popular
                   </div>
               )}

              <div className="flex flex-col h-full">
                 <div className="mb-4">
                    <h3 className={`text-xl font-semibold mb-1 ${tier.highlight ? 'text-[#141414]' : 'text-white'}`}>{tier.name}</h3>
                    <span className={`text-4xl font-semibold tracking-tight ${tier.highlight ? 'text-[#141414]' : 'text-white'}`}>{tier.price}</span>
                 </div>

                {/* Features List */}
                <div className="space-y-3 mb-6 flex-grow">
                    {/* Credits Line */}
                    <div className="flex items-center gap-2 font-semibold text-lg">
                        <Check className={`w-5 h-5 flex-shrink-0 ${tier.highlight ? 'text-[#141414]' : 'text-app-lime'}`} />
                        {tier.features[0]}
                    </div>

                    {/* Bonus credits */}
                    <div className={`text-sm space-y-1 ${tier.highlight ? 'text-[#141414]/80' : 'text-white/55'}`}>
                        {tier.features.slice(1, tier.features.length - 1).map((feature, i) => (
                           <p key={i} className={`font-semibold ${tier.highlight ? 'text-[#141414]' : 'text-white'}`}>{feature}</p>
                        ))}
                    </div>

                    {/* Ideal For */}
                    <p className={`text-sm leading-snug pt-2 ${tier.highlight ? 'text-[#141414]/70' : 'text-white/45'}`}>
                      {tier.features[tier.features.length - 1]}
                    </p>
                </div>

                <button
                  onClick={getPackage}
                  className={`w-full py-3.5 rounded-2xl font-semibold text-sm tracking-tight transition-all flex items-center justify-center gap-2 mt-auto ${
                    tier.highlight
                      ? 'bg-[#141414] text-white hover:bg-[#242424] shadow-lg'
                      : 'bg-white text-[#141414] hover:bg-app-lime border border-transparent'
                  }`}
                >
                  {tier.ctaText} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Credit Usage Explanation */}
        <div className="bg-app-surface border border-white/10 rounded-sheet p-6 flex flex-col md:flex-row items-center justify-center gap-4 text-center md:text-left max-w-4xl mx-auto">
             <div className="bg-app-lime/10 p-3 rounded-full">
                <Info className="w-6 h-6 text-app-lime" />
             </div>
             <div>
                <p className="text-white text-base font-semibold mb-1">
                   Context: <span className="text-app-lime">Standard class ≈ 30 credits</span>
                </p>
                <p className="text-white/55 text-sm">
                   Each class has a unique credit value based on the studio, time, and class type. You decide how to spend them.
                </p>
             </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;