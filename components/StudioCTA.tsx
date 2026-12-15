import React from 'react';
import { ArrowRight } from 'lucide-react';
import DashboardPreview from './DashboardPreview';

const StudioCTA: React.FC = () => {
  return (
    <section className="py-14 md:py-20 bg-app-bg border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-app-surface rounded-panel border border-white/10 p-8 md:p-16 relative overflow-hidden">
          {/* Decorative Background - Optimized */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[radial-gradient(circle_at_center,rgba(188,232,81,0.08)_0%,transparent_70%)] pointer-events-none"></div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
            <div>
              <span className="text-app-lime font-medium tracking-tight text-sm mb-4 block">For studios</span>
              <h2 className="text-4xl md:text-5xl font-semibold text-white mb-6 leading-tight tracking-tight">
                Grow your studio <br/> with us.
              </h2>
              <p className="text-white/55 text-lg mb-8 leading-relaxed">
                Join Tamareen and bring more members into your classes — without extra marketing costs. Every partner gets their own dashboard to manage classes, check-ins and earnings.
              </p>

              <a
                href="/partners/"
                className="inline-flex bg-white text-[#141414] hover:bg-app-lime transition-colors px-8 py-4 rounded-2xl font-semibold text-base tracking-tight items-center gap-2"
              >
                Partner with us <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <DashboardPreview compact />
          </div>
        </div>
      </div>
    </section>
  );
};

export default StudioCTA;