import React from 'react';
import { Instagram } from 'lucide-react';
import Logo from './Logo';
import StoreBadges from './StoreBadges';
import { INSTAGRAM_URL, SUPPORT_EMAIL, WHATSAPP_URL } from '../config/links';

const Footer: React.FC = () => {
  return (
    <footer className="bg-app-bg pt-16 pb-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr_1fr] gap-10 md:gap-12 mb-12">
          <div className="col-span-2 md:col-span-1">
             <a href="/" aria-label="Tamareen home" className="inline-block mb-6 hover:opacity-90 transition-opacity">
                {/* Increased height to h-24 (approx 96px) for massive footer logo */}
                <Logo className="h-7 w-auto" />
              </a>
              <p className="text-white/50 text-sm leading-relaxed mb-6">
                Tamareen is a fitness class booking app for Beirut, Lebanon. Book pilates, reformer, yoga, dance and cycling classes at boutique studios with one credit wallet. No memberships.
              </p>
              <StoreBadges />
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-5">Explore</h4>
            <ul className="space-y-4">
              <li><a href="/explore/" className="text-white/50 hover:text-app-lime text-sm transition-colors">Explore</a></li>
              <li><a href="/#how" className="text-white/50 hover:text-app-lime text-sm transition-colors">How it works</a></li>
              <li><a href="/#features" className="text-white/50 hover:text-app-lime text-sm transition-colors">Features</a></li>
              <li><a href="/#download" className="text-white/50 hover:text-app-lime text-sm transition-colors">Download</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-5">Support</h4>
            <ul className="space-y-4">
              <li><a href="/#faq" className="text-white/50 hover:text-app-lime text-sm transition-colors">FAQ</a></li>
              <li><a href="/#pricing" className="text-white/50 hover:text-app-lime text-sm transition-colors">Pricing</a></li>
              <li><a href="/partners/" className="text-sm transition-colors font-semibold text-app-lime hover:text-white">Partner with us</a></li>
              <li><a href={`mailto:${SUPPORT_EMAIL}`} className="text-white/50 hover:text-app-lime text-sm transition-colors">{SUPPORT_EMAIL}</a></li>
              <li><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="text-white/50 hover:text-app-lime text-sm transition-colors">WhatsApp support</a></li>
              <li><a href="/support" className="text-white/50 hover:text-app-lime text-sm transition-colors">Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-5">Legal</h4>
            <ul className="space-y-4">
              <li><a href="/privacy-policy" className="text-white/50 hover:text-app-lime text-sm transition-colors">Privacy Policy</a></li>
              <li><a href="/delete-account" className="text-white/50 hover:text-app-lime text-sm transition-colors">Delete account</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/35 text-sm">
            © {new Date().getFullYear()} Tamareen, a JECG Ventures SAL product. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <a 
              href={INSTAGRAM_URL}
              aria-label="Tamareen on Instagram" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-white/50 hover:text-app-lime transition-colors"
            >
              <Instagram className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;