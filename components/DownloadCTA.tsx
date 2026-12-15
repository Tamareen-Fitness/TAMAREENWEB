import React from 'react';
import StoreBadges from './StoreBadges';
import Logo from './Logo';

const DownloadCTA: React.FC = () => (
  <section id="download" className="py-14 md:py-20 bg-app-bg">
    <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-panel bg-app-lime px-8 py-12 md:px-16 md:py-16 text-center">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-black/10" />
        <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-white/20 blur-3xl" />
        <div className="relative">
          <div className="w-16 h-16 mx-auto mb-8 rounded-2xl bg-[#141414] flex items-center justify-center shadow-2xl">
            <Logo variant="icon" className="w-9 h-9" />
          </div>
          <h2 className="text-4xl md:text-6xl font-semibold text-[#141414] tracking-tight leading-[1.02] mb-5">
            Your next class is<br />one tap away.
          </h2>
          <p className="text-[#141414]/70 text-lg max-w-lg mx-auto mb-10">
            Download Tamareen free on iPhone and Android. Top up credits, book, and train anywhere in Beirut.
          </p>
          <StoreBadges size="lg" align="center" />
        </div>
      </div>
    </div>
  </section>
);

export default DownloadCTA;
