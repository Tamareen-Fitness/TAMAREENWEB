import React, { useEffect } from 'react';
import { Mail, Phone, MessageCircle, ArrowUpRight } from 'lucide-react';
import { WHATSAPP_URL } from '../../config/links';

const SUPPORT_PHONE = '+961 76 319 603';
const SUPPORT_EMAIL = 'support@tamareen.app';

const contacts = [
  { icon: Phone, label: 'Phone', value: SUPPORT_PHONE, href: 'tel:+96176319603' },
  { icon: Mail, label: 'Email', value: SUPPORT_EMAIL, href: `mailto:${SUPPORT_EMAIL}` },
  { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', href: WHATSAPP_URL, external: true },
];

const SupportPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Support | Tamareen';
  }, []);

  return (
    <main className="relative overflow-hidden px-5 pt-36 pb-20 md:pt-44 md:pb-28 sm:px-8 lg:px-12">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(188,232,81,0.10)_0%,transparent_65%)] pointer-events-none" />

      <section className="relative mx-auto w-full max-w-4xl animate-fade-up">
        <span className="eyebrow">We're here to help</span>
        <h1 className="mt-3 display text-7xl sm:text-8xl md:text-9xl text-white">
          Support
        </h1>
        <p className="mt-6 max-w-2xl section-lead">
          Contact Tamareen support for account, booking, payment, or studio assistance.
        </p>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {contacts.map((c) => (
            <a
              key={c.label}
              href={c.href}
              target={c.external ? '_blank' : undefined}
              rel={c.external ? 'noopener noreferrer' : undefined}
              className="surface-card group relative p-6 transition-all hover:border-app-lime/40 hover:-translate-y-1"
            >
              <ArrowUpRight className="absolute right-5 top-5 h-5 w-5 text-white/25 transition-colors group-hover:text-app-lime" aria-hidden="true" />
              <div className="icon-tile transition-colors group-hover:bg-app-lime group-hover:text-[#141414]">
                <c.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="mt-6 text-sm font-medium text-white/50">{c.label}</div>
              <div className="mt-1.5 break-words text-xl font-semibold tracking-tight text-white transition-colors group-hover:text-app-lime">
                {c.value}
              </div>
            </a>
          ))}
        </div>

        <p className="mt-10 text-sm text-white/45">
          Looking for quick answers? Check the <a href="/#faq" className="font-medium text-app-lime hover:text-white transition-colors">FAQ</a>.
        </p>
      </section>
    </main>
  );
};

export default SupportPage;
