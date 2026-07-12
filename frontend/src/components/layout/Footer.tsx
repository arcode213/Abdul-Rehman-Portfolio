import React from 'react';
import Link from 'next/link';
import { Github, Linkedin, Twitter, Youtube, Mail, Terminal } from 'lucide-react';

interface FooterSettings {
  aboutSection?: { bio?: string };
  contactInfo?: { email?: string };
  socialLinks?: { github?: string; linkedin?: string; twitter?: string; youtube?: string };
  siteMeta?: { brandName?: string; logoText?: string; footerTagline?: string };
}

// Highlight the first "." in the logo text with the brand accent (see Navbar).
const LogoText = ({ text }: { text: string }) => {
  const dot = text.indexOf('.');
  if (dot === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, dot)}
      <span className="text-cyan-400">.</span>
      {text.slice(dot + 1)}
    </>
  );
};

export const Footer = ({ settings }: { settings?: FooterSettings }) => {
  const bio = settings?.aboutSection?.bio || '';
  const social = settings?.socialLinks || {};
  const email = settings?.contactInfo?.email;
  const brandName = settings?.siteMeta?.brandName || 'Abdul Rehman Qureshi';
  const logoText = settings?.siteMeta?.logoText || 'A.Qureshi';
  const footerTagline = settings?.siteMeta?.footerTagline || '';

  return (
    <footer className="border-t border-slate-800/60 bg-slate-950/50 pt-16 pb-8 relative overflow-hidden mt-20">
      <div className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Terminal className="w-4 h-4" />
              </div>
              <span className="font-outfit font-bold text-lg text-slate-200">
                <LogoText text={logoText} />
              </span>
            </Link>
            {bio && (
              <p className="text-slate-400 text-sm max-w-md leading-relaxed mb-6">
                {bio}
              </p>
            )}
            <div className="flex items-center gap-4">
              {social.github && (
                <a href={social.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="text-slate-400 hover:text-cyan-400 transition-colors">
                  <Github className="w-5 h-5" />
                </a>
              )}
              {social.linkedin && (
                <a href={social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="text-slate-400 hover:text-cyan-400 transition-colors">
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
              {social.twitter && (
                <a href={social.twitter} target="_blank" rel="noreferrer" aria-label="Twitter" className="text-slate-400 hover:text-cyan-400 transition-colors">
                  <Twitter className="w-5 h-5" />
                </a>
              )}
              {social.youtube && (
                <a href={social.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" className="text-slate-400 hover:text-cyan-400 transition-colors">
                  <Youtube className="w-5 h-5" />
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} aria-label="Email" className="text-slate-400 hover:text-cyan-400 transition-colors">
                  <Mail className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-slate-200 font-semibold mb-4">Navigation</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><Link href="#projects" className="hover:text-cyan-400 transition-colors">Projects</Link></li>
              <li><Link href="#skills" className="hover:text-cyan-400 transition-colors">Skills</Link></li>
              <li><Link href="#experience" className="hover:text-cyan-400 transition-colors">Experience</Link></li>
              <li><Link href="/blog" className="hover:text-cyan-400 transition-colors">Blog</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-slate-200 font-semibold mb-4">Legal</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><Link href="/privacy" className="hover:text-cyan-400 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-cyan-400 transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/60 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {brandName}. All rights reserved.</p>
          {footerTagline && <p className="flex items-center gap-1">{footerTagline}</p>}
        </div>
      </div>
    </footer>
  );
};
