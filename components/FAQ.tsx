import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Reveal } from './Motion';

export interface FAQItem {
  question: string;
  /** Plain-text answer — used for the FAQPage structured data (must match what's on the page). */
  text: string;
  /** Optional richer markup shown on the page instead of `text`. */
  rich?: React.ReactNode;
}

// From the live classes on 30 Dec 2026 (90 classes, 30-60 credits, average 46).
// Update here, in Pricing.tsx and in public/llms.txt when prices move.
const ranges = [
  ['Reformer pilates', '56–60'],
  ['Aerial / pole', '40–60'],
  ['Cycling', '34–56'],
  ['Yoga', '34–50'],
  ['Strength / HIIT', '34–50'],
  ['Dance', '30–50'],
];

export const faqs: FAQItem[] = [
  {
    question: 'What is Tamareen?',
    text: "Tamareen is a fitness app for Beirut, Lebanon. One credit wallet lets you book classes at partner boutique studios — pilates, reformer, yoga, dance, cycling and more — with no membership or contract.",
  },
  {
    question: 'How do credits work?',
    text: 'Credits are your in-app currency for booking classes. Each class has its own credit value, usually between 30 and 60 credits depending on the class, and you can spend your credits at any partner studio.',
  },
  {
    question: 'How much does Tamareen cost?',
    text: 'The app is free to download. You buy credit packs in the app: Spark is $19.99 for 40 credits, Flow is $49.99 for 105 credits (5 on us) and Pulse is $99.99 for 220 credits (20 on us).',
  },
  {
    question: 'Is Tamareen a membership?',
    text: "No. There's no membership and no contract. Buy a credit pack when you need one and spend it on the classes you want, at any partner studio.",
  },
  {
    question: 'How many classes can I book?',
    text: 'It depends on the activity. Typical ranges are reformer pilates 56–60 credits, aerial and pole 40–60, cycling 34–56, yoga 34–50, strength and HIIT 34–50, and dance 30–50. Spark covers 1 class of up to 40 credits. On average Flow covers about 2 classes and Pulse about 4.',
    rich: (
      <div className="space-y-4">
        <p>It depends on the activity. Typical credit ranges:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ranges.map(([k, v]) => (
            <div key={k} className="bg-app-surface px-3 py-2.5 rounded-2xl border border-white/[0.06] flex justify-between gap-3 text-sm">
              <span className="text-white/55">{k}</span>
              <span className="text-white font-semibold whitespace-nowrap">{v} cr</span>
            </div>
          ))}
        </div>
        <p className="text-sm"><span className="text-white">Spark</span> covers 1 class of up to 40 credits. On average <span className="text-white">Flow</span> covers about 2 classes and <span className="text-white">Pulse</span> about 4.</p>
      </div>
    ),
  },
  {
    question: 'How do I check in at the studio?',
    text: 'Each booking gets a unique 5-digit code in the app. It appears 1 hour before class — show it at the studio reception to be marked present.',
  },
  {
    question: 'Can I cancel a class?',
    text: 'Yes. Cancel at least 6 hours before the class starts and your credits go back to your wallet. Later cancellations are not refunded.',
  },
  {
    question: 'Do I pay at the studio?',
    text: 'No. You pay for classes with credits in the app, so there is nothing to pay at the door. Just show your 5-digit check-in code.',
  },
  {
    question: 'Are there women-only classes?',
    text: 'Yes. Some partner studios run ladies-only classes. They are marked in the app and shown to women.',
  },
  {
    question: 'Where can I download Tamareen?',
    text: 'Tamareen is free on the App Store for iPhone and on Google Play for Android. Search for "Tamareen Fitness".',
  },
  {
    question: 'Can my studio join Tamareen?',
    text: 'Yes. Pilates, yoga, boxing, dance and fitness studios in Beirut can partner with Tamareen to fill classes and reach new members. See tamareen.app/partners to get started.',
  },
  {
    question: 'Which studios can I book in Beirut?',
    text: "Tamareen partners with boutique studios across Beirut for pilates, reformer, yoga, dance, cycling, strength and more. Open the map in the app to see the studios near you, and we're adding new partners all the time.",
  },
];

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 md:py-24 bg-app-bg">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
        <Reveal dir="skew" className="lg:sticky lg:top-28 self-start">
          <h2 className="section-title">Got<br /><span className="text-app-lime">questions?</span></h2>
          <p className="text-white/55 mt-5 max-w-xs">Credits, booking and check-ins at Beirut's studios.</p>
          <a href="/support" className="mt-6 inline-flex text-sm font-semibold text-app-lime hover:underline underline-offset-4">Still stuck? Talk to us →</a>
        </Reveal>

        <div className="space-y-2.5">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            return (
              <Reveal key={faq.question} dir="up" delay={Math.min(index, 5) * 60}
                className={`relative bg-app-surface border rounded-sheet overflow-hidden transition-colors ${open ? 'border-app-lime/40' : 'border-white/[0.06] hover:border-white/15'}`}>
                <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-1 bg-app-lime transition-transform duration-300 origin-top ${open ? 'scale-y-100' : 'scale-y-0'}`} />
                <h3>
                  <button
                    onClick={() => setOpenIndex(open ? null : index)}
                    aria-expanded={open}
                    aria-controls={`faq-${index}`}
                    className="w-full flex items-center justify-between gap-6 px-5 py-4 text-left"
                  >
                    <span className="text-base md:text-lg font-semibold text-white">{faq.question}</span>
                    <ChevronDown className={`w-5 h-5 flex-shrink-0 transition-transform duration-300 ${open ? 'rotate-180 text-app-lime' : 'text-white/40'}`} />
                  </button>
                </h3>
                {/* Always in the HTML (crawlable); collapsed with CSS */}
                <div id={`faq-${index}`} className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5 text-white/60 leading-relaxed">{faq.rich ?? <p>{faq.text}</p>}</div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
