'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavbarSettings {
  resumeUrl?: string;
  siteMeta?: { logoText?: string };
}

// Render the CMS-managed logo text, highlighting the first "." with the brand
// accent so "A.Qureshi" keeps its styled dot without hardcoding the name.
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

export const Navbar = ({ settings }: { settings?: NavbarSettings }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const resumeUrl = settings?.resumeUrl;
  const logoText = settings?.siteMeta?.logoText || 'A.Qureshi';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Projects', href: '#projects' },
    { name: 'Skills', href: '#skills' },
    { name: 'Experience', href: '#experience' },
    { name: 'Blog', href: '/blog' },
  ];

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'py-3' : 'py-5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className={`glass-panel flex items-center justify-between px-6 py-3 rounded-2xl transition-all duration-300 ${isScrolled ? 'bg-slate-900/80 shadow-lg' : 'bg-transparent border-transparent shadow-none'}`}>
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all">
              <Terminal className="w-4 h-4" />
            </div>
            <span className="font-outfit font-bold text-lg text-slate-200 group-hover:text-white transition-colors">
              <LogoText text={logoText} />
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-slate-400 hover:text-cyan-400 transition-colors"
              >
                {link.name}
              </Link>
            ))}
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-slate-400 hover:text-cyan-400 transition-colors"
              >
                Resume
              </a>
            )}
            <a
              href="#contact"
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-sm font-semibold hover:bg-slate-700 hover:text-white border border-slate-700 transition-all"
            >
              Contact Me
            </a>
          </nav>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2 text-slate-400 hover:text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden absolute top-[100%] left-6 right-6 mt-2 glass-panel rounded-2xl p-4 flex flex-col gap-4 shadow-2xl"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 text-slate-300 hover:bg-slate-800/50 hover:text-cyan-400 rounded-xl transition-colors font-medium"
                >
                  {link.name}
                </Link>
              ))}
              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 text-slate-300 hover:bg-slate-800/50 hover:text-cyan-400 rounded-xl transition-colors font-medium"
                >
                  Resume
                </a>
              )}
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 rounded-xl font-bold text-center mt-2"
              >
                Contact Me
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};
