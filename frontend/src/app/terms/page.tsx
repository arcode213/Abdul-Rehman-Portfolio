import React from 'react';
import type { Metadata } from 'next';
import { getSettings } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Terms of Service | Abdul Rehman Qureshi',
  description: 'The terms that govern your use of this website.',
};

export default async function TermsPage() {
  const settingsRes = await getSettings().catch(() => ({ data: {} }));
  const email = settingsRes.data?.contactInfo?.email;

  return (
    <div className="max-w-3xl mx-auto px-6 w-full py-16">
      <h1 className="text-4xl font-extrabold font-outfit text-white mb-4 tracking-tight">Terms of Service</h1>
      <p className="text-slate-500 text-sm mb-10">Last updated {new Date().getFullYear()}</p>

      <div className="prose prose-invert prose-slate max-w-none prose-headings:font-outfit prose-a:text-violet-400">
        <p>
          By accessing this website you agree to the following terms. If you do not agree, please discontinue use of the site.
        </p>

        <h2>Use of content</h2>
        <p>
          All content — including text, code samples, project write-ups, and articles — is provided for informational purposes.
          You may reference and share it with attribution, but you may not republish it as your own.
        </p>

        <h2>No warranty</h2>
        <p>
          The site and its content are provided &ldquo;as is&rdquo; without warranties of any kind. Technical opinions and code
          are shared in good faith but without any guarantee of fitness for a particular purpose.
        </p>

        <h2>AI assistant</h2>
        <p>
          The AI assistant generates responses automatically and may occasionally be inaccurate. Do not rely on it as
          professional advice.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          We are not liable for any damages arising from your use of, or inability to use, this website or any content or service
          it links to.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms?
          {email ? (
            <>
              {' '}Contact <a href={`mailto:${email}`}>{email}</a>.
            </>
          ) : (
            ' Use the contact form on the homepage.'
          )}
        </p>
      </div>
    </div>
  );
}
