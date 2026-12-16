import React, { useState, useEffect } from 'react';
import { Menu as MenuIcon, X, ArrowRight, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { detectStore } from '../config/links';

const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: 'How it works', href: '/#how' },
    { name: 'Features', href: '/#features' },
    { name: 'Pricing', href: '/#pricing' },
    { name: 'Explore', href: '/explore/' },
    { name: 'FAQ', href: '/#faq' },
  ];

  const handleDownload = () => {
    const store = detectStore();
    if (store) {
      window.open(store, '_blank', 'noopener');
      return;
    }
    const el = document.getElementById('download');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else window.location.href = '/#download';
  };

  return (
    <>
      {/* Same top bar as What's on and the studio/class pages. */}
      <nav aria-label="Main" className="fixed top-0 w-full z-[100] select-none border-b border-[#2c2c2e] bg-[rgba(18,18,18,0.94)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-4 lg:h-[76px] lg:px-8">
          <a href="/" aria-label="Tamareen home" className="z-[110] flex min-h-[44px] flex-shrink-0 items-center">
            <img src="/brand/tamareen-logo.svg" alt="" width={148} height={20} className="h-[18px] w-auto lg:h-6" />
          </a>

          {/* Computers */}
          <ul className="hidden lg:flex gap-1.5">
            {navLinks.map((link) => (
              <li key={link.name}>
                <a href={link.href} className="inline-flex min-h-[44px] items-center rounded-[10px] px-3 text-[16px] text-[#c2c2be] hover:text-white">
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          <div className="hidden lg:flex items-center gap-2.5">
            <a href="/partners/" className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-xl border border-[#8e8e91] px-[18px] text-[15px] font-semibold text-white">
              Partner with us
            </a>
            <button onClick={handleDownload} className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-xl bg-[#B4E443] px-[18px] text-[15px] font-semibold text-[#121212]">
              Download app
            </button>
          </div>

          {/* Phones and tablets */}
          <div className="z-[110] flex items-center gap-2 lg:hidden">
            <a href="/explore/" className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-xl border border-[#8e8e91] px-3.5 text-[15px] font-semibold text-white">
              Explore
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#8e8e91] text-white"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* FULL SCREEN MOBILE OVERLAY */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-app-bg z-[90] lg:hidden flex flex-col overflow-y-auto scrollbar-hide"
          >
             <div className="flex flex-col p-6 pt-28 pb-12 min-h-full max-w-lg mx-auto w-full">
                {/* Studio Section - Top of Mobile Menu */}
                <div className="mb-10">
                    <div className="bg-app-surface border border-app-lime/20 rounded-sheet p-6 sm:p-8 text-center relative overflow-hidden group shadow-2xl">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-app-lime/5 rounded-full blur-3xl -z-10"></div>
                      <Building2 className="w-12 h-12 text-app-lime mx-auto mb-4" />
                      <p className="text-xs font-semibold text-app-lime tracking-tight mb-2">For studios</p>
                      <h3 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight mb-6 leading-tight">Expand your <br/> studio business</h3>
                      <a
                          href="/partners/"
                          className="w-full bg-app-lime text-[#141414] py-4 rounded-2xl font-semibold tracking-tight text-base flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_rgba(188,232,81,0.4)] active:scale-95 transition-transform"
                      >
                          Partner with us <ArrowRight className="w-5 h-5" />
                      </a>
                    </div>
                </div>

                <div className="flex flex-col space-y-8 items-center px-4 mb-12">
                    {navLinks.map((link) => (
                        <a
                            key={link.name}
                            href={link.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight hover:text-app-lime transition-colors"
                        >
                            {link.name}
                        </a>
                    ))}
                </div>

                <div className="mt-auto flex flex-col items-center">
                    <button 
                        onClick={() => { handleDownload(); setMobileMenuOpen(false); }}
                        className="w-full max-w-sm bg-white text-[#141414] py-5 rounded-2xl text-lg font-semibold tracking-tight hover:bg-app-lime transition-colors shadow-2xl active:scale-95 transition-transform"
                    >
                        Get the app
                    </button>
                    <p className="mt-8 text-white/35 text-[11px] font-medium tracking-tight">© {new Date().getFullYear()} Tamareen · JECG Ventures SAL</p>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;