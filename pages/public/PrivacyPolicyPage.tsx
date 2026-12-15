import React, { useEffect } from 'react';

type PolicySection = {
  title: string;
  intro?: string;
  paragraphs?: string[];
  blocks?: Array<{
    label: string;
    text: string;
  }>;
  bullets?: string[];
  outro?: string;
};

const policySections: PolicySection[] = [
  {
    title: '1. Information We Collect',
    blocks: [
      {
        label: 'Account information.',
        text: 'When you sign up, we collect your name, email address, phone number, and password (stored securely, never in plain text).',
      },
      {
        label: 'Booking and activity information.',
        text: 'We collect the classes and studios you view, book, favorite, or waitlist, along with your booking history and check-in records, so we can confirm your reservations and generate your digital pass and check-in code.',
      },
      {
        label: 'Location information.',
        text: 'With your permission, we use your device location to show nearby studios on the map and improve search results. You can disable location access at any time in your device settings; some features, like studios near you, may not work without it.',
      },
      {
        label: 'Payment information.',
        text: 'When you purchase credits, our third-party payment processor collects and handles your payment card details directly. Tamareen does not store your full card number. We do retain a record of your purchases, credit balance, and transaction history.',
      },
      {
        label: 'Device and usage information.',
        text: 'We automatically collect information such as device type, operating system, app version, crash logs, and general usage patterns to help us fix bugs and improve the app.',
      },
      {
        label: 'Support and contact information.',
        text: 'If you contact our support team, we collect the information you share with us, such as your name, contact details, and the content of your message.',
      },
    ],
  },
  {
    title: '2. How We Use Your Information',
    bullets: [
      'Create and manage your account',
      'Process class bookings, cancellations, and waitlists',
      'Generate and validate your digital pass and check-in codes',
      'Process credit purchases and maintain your wallet balance',
      'Show you relevant studios, classes, and recommendations',
      'Send booking confirmations, reminders, and service-related notifications',
      'Respond to support requests',
      'Monitor, maintain, and improve the Service, including diagnosing technical issues',
      'Detect, prevent, and address fraud, abuse, or security issues',
      'Comply with legal obligations',
    ],
  },
  {
    title: '3. How We Share Your Information',
    intro:
      'We do not sell your personal information. We share information only in the following circumstances:',
    blocks: [
      {
        label: 'Partner studios.',
        text: 'When you book a class, we share the information the studio needs to honor your reservation, including your name, booking details, and your check-in code at the time of your visit.',
      },
      {
        label: 'Service providers.',
        text: 'We work with third parties that help us operate the Service, such as payment processors, cloud hosting providers, analytics providers, and customer support tools. These providers only receive the information needed to perform their function and are required to protect it.',
      },
      {
        label: 'Legal requirements.',
        text: 'We may disclose information if required by law, regulation, legal process, or governmental request, or to protect the rights, property, or safety of Tamareen, our users, or others.',
      },
      {
        label: 'Business transfers.',
        text: 'If Tamareen is involved in a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction. We will notify you of any such change.',
      },
    ],
  },
  {
    title: '4. Data Retention',
    paragraphs: [
      'We retain your information for as long as your account is active or as needed to provide the Service. We may retain certain information for longer periods where required for legitimate business purposes, such as record-keeping for transactions, or to comply with legal obligations.',
      'You may request deletion of your account and associated data at any time by contacting us. We will delete or anonymize your information unless we are required to retain it by law.',
    ],
  },
  {
    title: '5. Your Rights and Choices',
    intro: 'Depending on your location, you may have the right to:',
    bullets: [
      'Access the personal information we hold about you',
      'Request correction of inaccurate information',
      'Request deletion of your account and personal information',
      'Withdraw consent for location access or notifications at any time via your device settings',
      'Opt out of promotional communications by following the unsubscribe instructions in those messages; you will still receive essential service messages, such as booking confirmations',
    ],
    outro: 'To exercise any of these rights, contact us using the details below.',
  },
  {
    title: '6. Data Security',
    paragraphs: [
      'We use reasonable administrative, technical, and physical safeguards designed to protect your information from unauthorized access, loss, misuse, or alteration. However, no method of transmission or storage is 100% secure, and we cannot guarantee absolute security.',
    ],
  },
  {
    title: "7. Children's Privacy",
    paragraphs: [
      'Tamareen is not directed to children under 16, and we do not knowingly collect personal information from children under 16. If you believe a child has provided us with personal information, please contact us and we will take steps to delete it.',
    ],
  },
  {
    title: '8. Contact Us',
    paragraphs: [
      'If you have questions about this Privacy Policy or how we handle your information, contact us at:',
    ],
  },
  {
    title: '9. Changes to This Policy',
    paragraphs: [
      'We may update this Privacy Policy from time to time. If we make material changes, we will notify you through the app or by other means before the change takes effect. The Last updated date at the top of this page reflects the most recent revision.',
    ],
  },
];

const PrivacyPolicyPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Privacy Policy | Tamareen';
  }, []);

  return (
    <main className="relative overflow-hidden text-white">
      <section className="relative px-5 pt-36 pb-12 md:pt-44 md:pb-16 sm:px-8 lg:px-12">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(188,232,81,0.10)_0%,transparent_65%)] pointer-events-none" />
        <div className="relative mx-auto max-w-4xl animate-fade-up">
          <span className="eyebrow">Legal</span>
          <h1 className="mt-3 display text-6xl sm:text-8xl md:text-9xl">
            Privacy Policy
          </h1>
          <p className="mt-6 inline-flex rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-1.5 text-sm font-medium text-white/60">
            Last updated: August 28, 2026
          </p>
        </div>
      </section>

      {/* The policy sits on a rounded panel, like the app's sheets */}
      <div className="px-4 sm:px-8 lg:px-12 pb-20">
      <article className="relative mx-auto max-w-4xl rounded-panel bg-app-surface border border-white/[0.06] px-6 py-10 sm:px-10 md:px-14 md:py-14">
        <header className="space-y-5 border-b border-white/10 pb-10">
          <p className="text-lg leading-8 text-white/75">
            JECG VENTURES SAL (&quot;Tamareen,&quot; &quot;we,&quot; &quot;us,&quot; or
            &quot;our&quot;) operates the Tamareen mobile application and the website
            tamareen.app (together, the &quot;Service&quot;). This Privacy Policy explains
            what information we collect, how we use it, and the choices you have.
          </p>
          <p className="text-lg leading-8 text-white/70">
            By creating an account or using Tamareen, you agree to the collection and use
            of information in accordance with this policy.
          </p>
        </header>

        <div className="space-y-12 py-12">
          {policySections.map((section) => (
            <section key={section.title} className="space-y-5">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight text-white">
                {section.title}
              </h2>

              {section.intro ? (
                <p className="text-base leading-8 text-white/70">{section.intro}</p>
              ) : null}

              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="text-base leading-8 text-white/70">
                  {paragraph}
                </p>
              ))}

              {section.blocks?.map((block) => (
                <p key={block.label} className="text-base leading-8 text-white/70">
                  <strong className="font-semibold text-white">{block.label}</strong>{' '}
                  {block.text}
                </p>
              ))}

              {section.bullets ? (
                <ul className="space-y-3 pl-5">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="list-disc text-base leading-7 text-white/70 marker:text-app-lime"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.outro ? (
                <p className="text-base leading-8 text-white/70">{section.outro}</p>
              ) : null}

              {section.title === '8. Contact Us' ? (
                <div className="rounded-sheet border border-white/10 bg-white/[0.04] p-6 text-base leading-8 text-white/70">
                  <p className="font-semibold text-white">JECG VENTURES SAL</p>
                  <p>
                    Website:{' '}
                    <a
                      className="font-medium text-app-lime underline-offset-4 hover:underline"
                      href="https://tamareen.app"
                      rel="noreferrer"
                      target="_blank"
                    >
                      tamareen.app
                    </a>
                  </p>
                  <p>Phone: +961 76 319 603</p>
                </div>
              ) : null}
            </section>
          ))}
        </div>
      </article>
      </div>
    </main>
  );
};

export default PrivacyPolicyPage;
