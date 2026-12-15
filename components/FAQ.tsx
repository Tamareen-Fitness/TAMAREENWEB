import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FAQItem {
  question: string;
  /** Plain-text answer — used for the FAQPage structured data (must match what's on the page). */
  text: string;
  /** Optional richer markup shown on the page instead of `text`. */
  rich?: React.ReactNode;
}

const ranges = [
  ['Pilates reformer', '24–40'],
  ['Boxing / strength / HIIT', '20–36'],
  ['Premium specialty', '32–48'],
  ['Yoga / mat / dance', '16–28'],
  ['Gym day-pass', '12–24'],
];

export const faqs: FAQItem[] = [
  {
    question: 'What is Tamareen?',
    text: "Tamareen is a fitness app for Beirut, Lebanon. One credit wallet lets you book classes at partner boutique studios — pilates, reformer, yoga, Lagree, boxing, dance and more — with no membership or contract.",
  },
  {
    question: 'How do credits work?',
    text: 'Credits are your in-app currency for booking classes. Each class has its own credit value, usually between 12 and 40 credits, and you can spend your credits at any partner studio.',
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
    text: 'It depends on the activity. Typical ranges are pilates reformer 24–40 credits, boxing, strength and HIIT 20–36, premium specialty 32–48, yoga, mat and dance 16–28, and a gym day-pass 12–24. On average Spark covers 1–2 classes, Flow 3–5 and Pulse 7–10.',
    rich: (
      <div className="space-y-4">
        <p>It depends on the activity. Typical credit ranges:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ranges.map(([k, v]) => (
            <div key={k} className="bg-app-surface px-3 py-2.5 rounded-2xl border border-white/[0.06] flex justify-between gap-3 text-sm">
              <span className="text-neutral-400">{k}</span>
              <span className="text-white font-semibold whitespace-nowrap">{v} cr</span>
            </div>
          ))}
        </div>
        <p className="text-sm">On average <span className="text-white">Spark</span> covers 1–2 classes, <span className="text-white">Flow</span> 3–5 and <span className="text-white">Pulse</span> 7–10.</p>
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
    question: 'Which studios can I book in Beirut?',
    text: "Tamareen partners with boutique studios across Beirut for pilates, reformer, yoga, Lagree, boxing, dance, cardio and more. Open the map in the app to see the studios near you, and we're adding new partners all the time.",
  },
];

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 md:py-20 bg-app-bg border-t border-white/5">
      <div className="max-w-3xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-semibold text-white tracking-tight mb-3">Frequently asked questions</h2>
          <p className="text-white/55">Credits, booking and check-ins at Beirut's studios.</p>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            return (
              <div key={faq.question} className="bg-app-surface border border-white/[0.06] rounded-sheet overflow-hidden">
                <h3>
                  <button
                    onClick={() => setOpenIndex(open ? null : index)}
                    aria-expanded={open}
                    aria-controls={`faq-${index}`}
                    className="w-full flex items-center justify-between gap-6 px-5 py-4 text-left"
                  >
                    <span className="text-base md:text-lg font-semibold text-white">{faq.question}</span>
                    <ChevronDown className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-app-lime' : 'text-white/40'}`} />
                  </button>
                </h3>
                {/* Always in the HTML (crawlable); collapsed with CSS */}
                <div id={`faq-${index}`} className={`grid transition-[grid-template-rows] duration-200 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5 text-white/60 leading-relaxed">{faq.rich ?? <p>{faq.text}</p>}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
