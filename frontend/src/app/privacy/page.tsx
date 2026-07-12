import React from 'react';
import type { Metadata } from 'next';
import { getSettings } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Privacy Policy | Abdul Rehman Qureshi',
  description: 'How this site collects, uses, and protects your information.',
};

export default async function PrivacyPage() {
  const settingsRes = await getSettings().catch(() => ({ data: {} }));
  const email = settingsRes.data?.contactInfo?.email;

  return (
    <div className="max-w-3xl mx-auto px-6 w-full py-16">
      <h1 className="text-4xl font-extrabold font-outfit text-white mb-4 tracking-tight">Privacy Policy</h1>
      <p className="text-slate-500 text-sm mb-10">Last updated {new Date().getFullYear()}</p>

      <div className="prose prose-invert prose-slate max-w-none prose-headings:font-outfit prose-a:text-violet-400">
        <p>
          This website is a personal portfolio. It is designed to respect your privacy and collects the minimum amount of
          information necessary to operate.
        </p>

        <h2>Information we collect</h2>
        <ul>
          <li>
            <strong>Contact form.</strong> When you submit the contact form we receive the name, email address, and message you
            provide so we can respond to your inquiry.
          </li>
          <li>
            <strong>Chatbot.</strong> Messages you send to the AI assistant are processed to generate a response and are not used
            to build an advertising profile.
          </li>
          <li>
            <strong>Basic technical data.</strong> Standard server logs (such as IP address) may be recorded for security and
            rate-limiting purposes.
          </li>
        </ul>

        <h2>How we use it</h2>
        <p>
          Information is used solely to respond to inquiries, operate and secure the site, and improve the content. We do not sell
          your personal data.
        </p>

        <h2>Third-party services</h2>
        <p>
          This site relies on infrastructure providers (hosting, database, media delivery, and an AI model provider) that process
          data on our behalf under their own privacy terms.
        </p>

        <h2>Your choices</h2>
        <p>
          You may request access to or deletion of any personal information you have submitted via the contact form.
          {email ? (
            <>
              {' '}Reach out at <a href={`mailto:${email}`}>{email}</a>.
            </>
          ) : null}
        </p>
      </div>
    </div>
  );
}
