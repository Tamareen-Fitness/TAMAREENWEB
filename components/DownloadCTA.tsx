import React from 'react';
import StoreBadges from './StoreBadges';
import { Reveal } from './Motion';

const DownloadCTA: React.FC = () => (
  <section id="download" className="relative overflow-hidden bg-black">
    <img src="/photos/run.jpg" alt="Woman running on a treadmill at the gym" loading="lazy"
      className="absolute inset-0 h-full w-full object-cover object-[50%_35%] brightness-[1.6]" />
    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/60" />
    <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-28 md:py-44 text-center">
      <Reveal dir="up">
        <h2 className="display text-white text-[26vw] sm:text-[20vw] lg:text-[240px]">
          Your <span className="text-app-lime">move.</span>
        </h2>
        <p className="text-white/75 text-lg md:text-xl max-w-lg mx-auto mt-6 mb-10">
          Download Tamareen free on iPhone and Android. Top up credits, book, and train anywhere in Beirut.
        </p>
        <StoreBadges size="lg" align="center" />
      </Reveal>
    </div>
  </section>
);

export default DownloadCTA;
