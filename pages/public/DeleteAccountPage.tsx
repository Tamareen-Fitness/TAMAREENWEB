import React, { useEffect } from 'react';
import { WHATSAPP_URL } from '../../config/links';

const REQUEST_URL = `${WHATSAPP_URL}?text=${encodeURIComponent('Please delete my Tamareen account and my personal data.')}`;

const steps = [
  'Message Tamareen support on WhatsApp at +961 76 319 603, from the phone number on your account.',
  'Write: “Please delete my Tamareen account and my personal data.”',
  'We confirm the request is yours, then delete the account within 30 days of your request.',
];

const deleted = [
  'Your name, email address, phone number, gender and profile photo',
  'Your interests, goals, favorites and saved location',
  'Your booking history and app activity linked to you',
  'Your saved card reference and notification settings',
];

const beforeYouAsk = [
  'Unused credits are lost when the account is deleted. This cannot be undone.',
  'Cancel any upcoming bookings first.',
  'The Delete Account button in the app clears your profile and signs you out, but keeps your credits, bookings and payment history in case you return. To delete everything, use the request above.',
];

const List: React.FC<{ items: string[]; ordered?: boolean }> = ({ items, ordered }) => {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className="space-y-3 pl-5">
      {items.map((item) => (
        <li key={item} className={`${ordered ? 'list-decimal' : 'list-disc'} text-base leading-7 text-white/70 marker:text-app-lime`}>
          {item}
        </li>
      ))}
    </Tag>
  );
};

const Heading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight text-white">{children}</h2>
);

const DeleteAccountPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Delete Your Account | Tamareen';
  }, []);

  return (
    <main className="relative overflow-hidden text-white">
      <section className="relative px-5 pt-36 pb-12 md:pt-44 md:pb-16 sm:px-8 lg:px-12">
        <div className="relative mx-auto max-w-4xl animate-fade-up">
          <span className="eyebrow">Your account</span>
          <h1 className="mt-3 display text-6xl sm:text-8xl md:text-9xl">Delete your account</h1>
          <p className="mt-6 max-w-2xl section-lead">
            How to ask Tamareen (JECG Ventures SAL) to delete your account and your personal data.
          </p>
        </div>
      </section>

      <div className="px-4 sm:px-8 lg:px-12 pb-20">
        <article className="relative mx-auto max-w-4xl space-y-12 rounded-panel bg-app-surface border border-white/[0.06] px-6 py-10 sm:px-10 md:px-14 md:py-14">
          <section className="space-y-5">
            <Heading>How to request it</Heading>
            <List items={steps} ordered />
            <a
              href={REQUEST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center rounded-full bg-app-lime px-6 text-base font-semibold text-[#141414] transition-colors hover:bg-white"
            >
              Request deletion on WhatsApp
            </a>
          </section>

          <section className="space-y-5">
            <Heading>What we delete</Heading>
            <List items={deleted} />
          </section>

          <section className="space-y-5">
            <Heading>What we may keep</Heading>
            <p className="text-base leading-8 text-white/70">
              Records of payments and credit purchases, only where the law requires us to keep them and only for as long as it does.
            </p>
          </section>

          <section className="space-y-5">
            <Heading>Before you ask</Heading>
            <List items={beforeYouAsk} />
            <p className="text-base leading-8 text-white/70">
              More about your information is in our{' '}
              <a href="/privacy-policy" className="font-medium text-app-lime underline-offset-4 hover:underline">Privacy Policy</a>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
};

export default DeleteAccountPage;
