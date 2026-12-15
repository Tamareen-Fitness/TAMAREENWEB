import React from 'react';
import DashboardPreview from './DashboardPreview';
import { WHATSAPP_URL, SUPPORT_EMAIL } from '../config/links';
import { ArrowRight, Users, ShieldCheck, DollarSign, Settings, Globe, CheckCircle2, Activity } from 'lucide-react';

const PARTNER_WA = `${WHATSAPP_URL}?text=${encodeURIComponent('Hi Tamareen, I would like to list my studio on Tamareen.')}`;
const DEMO_MAIL = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Studio partner demo')}`;

const benefits = [
  { icon: DollarSign, title: 'Guaranteed payouts', desc: 'You set your wholesale price. Studios get paid for every attended booking — directly, on time, every month.' },
  { icon: ShieldCheck, title: 'Verified attendance', desc: 'Every booking generates a secure 5-digit check-in code. No QR scanners. No fake check-ins.' },
  { icon: Users, title: 'Fill empty spots', desc: 'List your classes on Tamareen and unlock new revenue from sessions that would otherwise remain empty.' },
  { icon: Globe, title: 'No marketing costs', desc: 'We attract users. You focus on the classes. Zero ads. Zero campaigns. Zero extra work.' },
  { icon: Settings, title: 'Control your pricing', desc: 'You choose your MSRP and wholesale rate. Full transparency. No commission surprises.' },
  { icon: Activity, title: 'Real visibility', desc: 'Your classes and instructors become discoverable across the entire Tamareen user base.' },
];

const steps = [
  { step: '01', title: 'Apply to join', desc: 'Submit your studio details. Our team reviews your application within 48 hours.' },
  { step: '02', title: 'Set pricing', desc: 'You choose your class MSRP and your wholesale payout. We handle the rest.' },
  { step: '03', title: 'Go live', desc: 'We upload your schedule. Users book instantly. You get paid.' },
];

const fits = ['Pilates studios', 'Yoga studios', 'Boxing gyms', 'HIIT centers', 'Cross-training', 'Boutique fitness', 'Independent instructors'];

const StudioLanding: React.FC = () => {
  return (
    <div className="bg-app-bg text-white overflow-hidden">

      {/* 1. Hero — headline first, like the homepage */}
      <section className="relative pt-36 md:pt-44 pb-16 md:pb-20 px-5 sm:px-6 lg:px-8 text-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[700px] bg-[radial-gradient(circle_at_center,rgba(188,232,81,0.12)_0%,transparent_65%)] pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10 animate-fade-up">
          <div className="inline-flex items-center gap-2 mb-7 px-3.5 py-1.5 bg-white/[0.06] border border-white/10 rounded-full">
            <span className="w-2 h-2 bg-app-lime rounded-full animate-pulse" />
            <span className="text-xs font-medium text-white tracking-wide">For gym owners &amp; studios</span>
          </div>

          <h1 className="display text-[64px] sm:text-8xl md:text-[128px] mb-7">
            Grow your studio <br className="hidden sm:block" />
            <span className="text-app-lime">with Tamareen.</span>
          </h1>

          <p className="section-lead md:text-xl mb-10 max-w-2xl mx-auto">
            Fill more classes, reach new clients, and get guaranteed payouts — without extra marketing costs.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href={PARTNER_WA} target="_blank" rel="noopener noreferrer" className="btn-lime w-full sm:w-auto px-8 py-4">
              Become a partner <ArrowRight className="w-4 h-4" />
            </a>
            <a href={DEMO_MAIL} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full sm:w-auto px-8 py-4">
              Book a demo
            </a>
          </div>
        </div>
      </section>

      {/* 2. Partner dashboard */}
      <section className="py-14 md:py-20 px-5 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
            <span className="eyebrow">Your partner dashboard</span>
            <h2 className="mt-3 section-title md:text-5xl">
              Everything about your studio, <span className="text-app-lime">in one place.</span>
            </h2>
            <p className="mt-5 section-lead">
              Every partner studio gets its own dashboard. Add and manage your classes, see who booked, check members in with their 5-digit code, and follow your earnings and payouts in real time.
            </p>
          </div>
          <DashboardPreview />
          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
            {['Add & edit classes', 'Live bookings', 'Code check-in', 'Earnings & payouts'].map((t) => (
              <div key={t} className="surface-card flex items-center justify-center gap-2 rounded-2xl px-3 py-3.5 text-xs md:text-sm font-medium text-white">
                <CheckCircle2 className="w-4 h-4 text-app-lime shrink-0" /> {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Value + benefits */}
      <section className="py-14 md:py-20 px-5 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10 md:mb-12">
            <h2 className="section-title-sm md:text-5xl">
              More clients. <span className="text-app-lime">Zero admin.</span> Guaranteed revenue.
            </h2>
            <p className="mt-5 section-lead">
              Tamareen helps you increase class attendance, attract new customers, and streamline check-in — all while keeping control of your pricing and your brand.
            </p>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-5 px-5 md:mx-0 md:px-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-5 md:pb-0 scrollbar-hide">
            {benefits.map((item) => (
              <div key={item.title} className="surface-card group flex-shrink-0 w-[82vw] md:w-auto snap-center p-6 md:p-7 transition-all hover:border-app-lime/30 md:hover:-translate-y-1">
                <div className="icon-tile mb-5 transition-colors group-hover:bg-app-lime group-hover:text-[#141414]">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg md:text-xl font-semibold mb-2 text-white">{item.title}</h3>
                <p className="text-white/55 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How it works */}
      <section className="py-14 md:py-20 px-5 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 md:mb-12">
            <span className="eyebrow">Getting started</span>
            <h2 className="mt-3 section-title-sm md:text-5xl">How it works</h2>
          </div>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-5 px-5 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:gap-5 md:pb-0 scrollbar-hide">
            {steps.map((item) => (
              <div key={item.step} className="surface-card group relative overflow-hidden flex-shrink-0 w-[78vw] md:w-auto snap-center p-7 md:p-8 rounded-panel transition-colors hover:border-app-lime/30">
                <span className="absolute -bottom-8 -right-3 text-[120px] font-extrabold leading-none text-white/[0.04] select-none transition-colors group-hover:text-app-lime/10">{item.step}</span>
                <div className="text-app-lime text-sm font-medium mb-3">Step {item.step}</div>
                <h3 className="text-2xl font-bold tracking-tight text-white mb-3">{item.title}</h3>
                <p className="text-white/55 text-sm leading-relaxed relative z-10">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. A perfect fit for */}
      <section className="py-10 md:py-14 px-5">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm font-medium text-white/45 mb-5">A perfect fit for</p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {fits.map((tag) => <span key={tag} className="chip">{tag}</span>)}
          </div>
        </div>
      </section>

      {/* 6. Pricing for studios — the lime panel, like the homepage download card */}
      <section className="py-14 md:py-20 px-5 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto relative overflow-hidden rounded-panel bg-app-lime text-[#141414] px-6 py-12 md:px-16 md:py-16 text-center">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-black/10" />
          <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-white/20 blur-3xl" />
          <div className="relative max-w-3xl mx-auto">
            <h2 className="display text-6xl md:text-8xl mb-6">Simple pricing</h2>
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 mb-10 text-sm md:text-base font-semibold">
              <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5" /> No monthly fees</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5" /> No setup fees</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5" /> No hidden charges</div>
            </div>

            <div className="bg-[#141414] text-white p-7 md:p-8 rounded-sheet w-full max-w-xl mx-auto shadow-2xl">
              <p className="text-white/50 text-sm font-medium mb-3">Your revenue formula</p>
              <div className="text-lg md:text-2xl font-semibold tracking-tight">
                <span className="text-app-lime">Your profit</span> = <span className="underline decoration-app-lime decoration-2 underline-offset-4">Wholesale price</span> × <span className="underline decoration-app-lime decoration-2 underline-offset-4">Attended users</span>
              </div>
              <p className="text-white/45 text-sm mt-4">We take care of everything else.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final CTA */}
      <section className="pt-6 pb-20 md:pb-24 px-5 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="section-title md:text-7xl mb-9">
            Ready to grow <br /> <span className="text-app-lime">your studio?</span>
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href={PARTNER_WA} target="_blank" rel="noopener noreferrer" className="btn-lime w-full sm:w-auto px-10 py-4">
              Become a partner
            </a>
            <a href={PARTNER_WA} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full sm:w-auto px-10 py-4">
              Schedule a call
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default StudioLanding;
