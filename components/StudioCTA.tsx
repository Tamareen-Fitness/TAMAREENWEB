import React from 'react';
import { ArrowRight } from 'lucide-react';
import DashboardPreview from './DashboardPreview';

const StudioCTA: React.FC = () => {
  return (
    <section className="py-16 md:py-24 bg-app-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-app-surface rounded-panel border border-white/10 p-8 md:p-16 relative overflow-hidden">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-2 bg-app-lime" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
            <div>
              <span className="eyebrow mb-4">For studios</span>
              <h2 className="section-title mb-6">
                Grow your<br/>studio <span className="text-app-lime">with us.</span>
              </h2>
              <p className="text-white/55 text-lg mb-8 leading-relaxed">
                Join Tamareen and bring more members into your classes — without extra marketing costs. Every partner gets their own dashboard to manage classes, check-ins and earnings.
              </p>

              <a
                href="/partners/"
                className="btn-white"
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