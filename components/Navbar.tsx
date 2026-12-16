import React, { useState, useEffect } from 'react';
import { Menu as MenuIcon, X, ArrowRight, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from './Logo';
import { detectStore } from '../config/links';

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    // Passive listener improves scroll performance
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const navLinks = [
    { name: "What's on", href: '/explore/' },
    { name: 'How it works', href: '/#how' },
    { name: 'Features', href: '/#features' },
    { name: 'Pricing', href: '/#pricing' },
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
      <nav
        className={`fixed top-0 w-full z-[100] transition-all duration-500 select-none ${
          isScrolled || mobileMenuOpen
            ? 'bg-app-bg/95 backdrop-blur-xl border-b border-white/10 py-2 md:py-3'
            : 'bg-transparent py-6 md:py-8'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 min-[380px]:px-6 lg:px-12">
          <div className="flex justify-between items-center">
            {/* MASSIVE UPPER LEFT LOGO - FIXED SIZE */}
            <a
              href="/"
              aria-label="Tamareen home"
              className="flex-shrink-0 flex items-center cursor-pointer group transition-transform active:scale-95 z-[110]"
            >
              <Logo className={`w-auto transition-all duration-500 ${isScrolled ? 'h-[18px] min-[380px]:h-5 md:h-6' : 'h-5 min-[380px]:h-6 sm:h-7 md:h-8'}`} />
            </a>

            {/* DESKTOP NAVIGATION */}
            <div className="hidden xl:flex items-center gap-8 2xl:gap-12 ml-10">
              <div className="flex items-center gap-7 2xl:gap-10">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="text-white/60 hover:text-white transition-colors text-sm font-medium tracking-tight whitespace-nowrap"
                  >
                    {link.name}
                  </a>
                ))}
              </div>
              
              <div className="h-10 w-px bg-white/10"></div>

              {/* STUDIO OWNER SPECIFIC SECTION */}
              <div className="flex items-center gap-4">
                <a
                  href="/partners/"
                  className={`group relative flex flex-col items-start whitespace-nowrap bg-white/[0.06] hover:bg-app-lime/10 border border-app-lime/25 hover:border-app-lime/60 transition-all ${isScrolled ? 'px-4 py-2 rounded-2xl' : 'px-6 py-3 rounded-2xl'}`}
                >
                  <span className={`flex items-center gap-1.5 font-semibold text-app-lime tracking-tight transition-all ${isScrolled ? 'text-[9px] mb-0.5' : 'text-[11px] mb-0.5'}`}>
                    <Building2 className={isScrolled ? "w-3 h-3" : "w-3.5 h-3.5"} /> For studios
                  </span>
                  <span className={`text-white font-semibold tracking-tight leading-tight group-hover:text-app-lime transition-colors ${isScrolled ? 'text-sm' : 'text-lg'}`}>
                    Partner with us
                  </span>
                </a>

                <button
                  onClick={handleDownload}
                  className={`whitespace-nowrap bg-app-lime hover:bg-brand-400 text-[#141414] font-semibold tracking-tight shadow-[0_8px_30px_-8px_rgba(188,232,81,0.5)] hover:-translate-y-0.5 transition-all ${isScrolled ? 'px-6 py-2.5 rounded-2xl text-sm' : 'px-8 py-3.5 rounded-2xl text-[15px]'}`}
                >
                  Download app
                </button>
              </div>
            </div>

            {/* MOBILE NAVIGATION BUTTONS */}
            <div className="xl:hidden z-[110] flex items-center gap-3">
               <a
                  href="/explore/"
                  className="inline-flex min-h-[44px] items-center rounded-2xl border border-white/25 bg-white/[0.06] px-3 min-[380px]:px-4 text-[15px] font-semibold text-white active:scale-95 transition-all"
               >
                  Explore
               </a>
               <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="text-white p-2.5 sm:p-3 rounded-2xl bg-white/[0.08] border border-white/10 active:scale-90 transition-all flex items-center justify-center"
                  aria-label="Toggle Menu"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6 sm:w-8 sm:h-8" /> : <MenuIcon className="w-6 h-6 sm:w-8 sm:h-8" />}
                </button>
            </div>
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
            className="fixed inset-0 bg-app-bg z-[90] xl:hidden flex flex-col overflow-y-auto scrollbar-hide"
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