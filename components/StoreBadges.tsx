import React from 'react';
import { APP_STORE_URL, PLAY_STORE_URL } from '../config/links';

interface StoreBadgesProps {
  className?: string;
  size?: 'md' | 'lg';
  align?: 'start' | 'center';
}

const AppleIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 384 512" className={className} fill="currentColor" aria-hidden="true">
    <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
  </svg>
);

const PlayIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
    <path fill="#00d7fe" d="M48 59.5v393c0 9.3 5.3 17.3 13 21.3L289 256 61 38.2c-7.7 4-13 12-13 21.3z" />
    <path fill="#00f076" d="M361.3 184.3 104.4 35.7c-11.7-6.8-25.3-6.3-35.9-.4L289 256z" />
    <path fill="#ff3a44" d="M68.5 476.7c10.6 5.9 24.2 6.4 35.9-.4l256.9-148.6L289 256z" />
    <path fill="#ffd500" d="m443.6 210.2-82.3-47.6L289 256l72.3 72.3 82.3-47.6c25.8-14.9 25.8-55.7 0-70.5z" />
  </svg>
);

const StoreBadges: React.FC<StoreBadgesProps> = ({ className = '', size = 'md', align = 'start' }) => {
  const h = size === 'lg' ? 'h-[60px] px-5 gap-3' : 'h-[52px] px-4 gap-2.5';
  const icon = size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';
  const big = size === 'lg' ? 'text-[21px]' : 'text-[18px]';
  const base = `group inline-flex items-center justify-center min-w-[178px] ${h} rounded-2xl bg-black text-white border border-white/20 hover:border-app-lime hover:-translate-y-0.5 hover:shadow-[0_12px_40px_-12px_rgba(188,232,81,0.5)] transition-all duration-300`;

  return (
    <div className={`flex flex-wrap gap-3 ${align === 'center' ? 'justify-center' : 'justify-start'} ${className}`}>
      <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className={base} aria-label="Download Tamareen on the App Store">
        <AppleIcon className={`${icon} text-white`} />
        <span className="flex flex-col items-start leading-none text-left">
          <span className="text-[10px] font-medium tracking-wide text-white/80">Download on the</span>
          <span className={`${big} font-semibold tracking-tight mt-0.5`}>App Store</span>
        </span>
      </a>
      <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={base} aria-label="Get Tamareen on Google Play">
        <PlayIcon className={icon} />
        <span className="flex flex-col items-start leading-none text-left">
          <span className="text-[10px] font-medium tracking-wide uppercase text-white/80">Get it on</span>
          <span className={`${big} font-semibold tracking-tight mt-0.5`}>Google Play</span>
        </span>
      </a>
    </div>
  );
};

export default StoreBadges;
