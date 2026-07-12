'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Code2, Database, Cloud, Sparkles, Github, Linkedin, ArrowRight } from 'lucide-react';

// Lightweight typewriter: cycles through the phrases, typing then deleting each.
function useTypewriter(phrases: string[], fallback: string) {
  const list = phrases && phrases.length > 0 ? phrases : [fallback];
  const [index, setIndex] = React.useState(0);
  const [text, setText] = React.useState('');
  const [deleting, setDeleting] = React.useState(false);

  React.useEffect(() => {
    // A single phrase needs no animation — just show it.
    if (list.length === 1 && text === list[0]) return;

    const current = list[index % list.length];
    let delay = deleting ? 45 : 90;

    if (!deleting && text === current) {
      delay = 1800; // pause at the full word
    } else if (deleting && text === '') {
      delay = 400;
    }

    const timer = setTimeout(() => {
      if (!deleting && text === current) {
        if (list.length > 1) setDeleting(true);
      } else if (deleting && text === '') {
        setDeleting(false);
        setIndex((i) => (i + 1) % list.length);
      } else {
        setText(current.slice(0, deleting ? text.length - 1 : text.length + 1));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, deleting, index, list]);

  return text || (list.length === 1 ? list[0] : '');
}

export const HeroSection = ({ settings }: { settings: any }) => {
  const hero = settings?.heroSection || {};
  const about = settings?.aboutSection || {};
  const social = settings?.socialLinks || {};

  const profileImage = about.profileImageUrl || '/Profile.png';
  const typed = useTypewriter(hero.typewriterText || [], hero.subtitle || 'AI Engineer & Full-Stack Architect');

  return (
    <section className="relative min-h-[90vh] flex flex-col items-center justify-center py-20 overflow-hidden">
      {/* Deep Aurora Background & Texture */}
      <div className="absolute inset-0 z-0 opacity-[0.04] mix-blend-overlay pointer-events-none" style={{ backgroundImage: 'url(/Banner.png)', backgroundSize: 'cover', backgroundPosition: 'center' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-fuchsia-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Command Center Layout */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center justify-center">
        
        {/* Floating Capability Orbit */}
        <div className="relative w-full aspect-square max-w-[500px] flex items-center justify-center mb-8">
          {/* Central AI Core */}
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="absolute z-20 w-40 h-40 md:w-48 md:h-48 rounded-full premium-panel flex flex-col items-center justify-center border-violet-500/30 shadow-[0_0_80px_-20px_rgba(139,92,246,0.5)] overflow-hidden group"
          >
            <img src={profileImage} alt="Profile" className="w-full h-full object-cover opacity-80 mix-blend-luminosity group-hover:mix-blend-normal group-hover:opacity-100 transition-all duration-700" />
            <div className="absolute inset-0 rounded-full border-2 border-violet-500/20 animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-0 rounded-full shadow-[inset_0_0_20px_rgba(139,92,246,0.5)] pointer-events-none" />
          </motion.div>

          {/* Orbiting Cards using framer-motion floating animation */}
          {/* Top Left */}
          <FloatingCard 
            icon={<Code2 className="w-4 h-4 md:w-5 md:h-5" />} title="Full Stack" delay={0} 
            className="absolute top-[10%] left-[0%] md:-left-[10%] z-30" 
          />
          {/* Top Right */}
          <FloatingCard 
            icon={<Brain className="w-4 h-4 md:w-5 md:h-5" />} title="AI Systems" delay={0.2} 
            className="absolute top-[15%] right-[0%] md:-right-[10%] z-30" 
          />
          {/* Bottom Left */}
          <FloatingCard 
            icon={<Database className="w-4 h-4 md:w-5 md:h-5" />} title="Architecture" delay={0.4} 
            className="absolute bottom-[20%] left-[5%] md:-left-[5%] z-30" 
          />
          {/* Bottom Right */}
          <FloatingCard 
            icon={<Cloud className="w-4 h-4 md:w-5 md:h-5" />} title="Cloud Native" delay={0.6} 
            className="absolute bottom-[10%] right-[10%] md:-right-[5%] z-30" 
          />
        </div>

        {/* Hero Typography */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-center max-w-3xl px-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full premium-panel text-violet-300 text-xs font-bold tracking-widest uppercase mb-8 border-violet-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{typed || hero.subtitle || 'AI Engineer & Full-Stack Architect'}</span>
            <span className="inline-block w-0.5 h-3 bg-violet-400 animate-pulse" aria-hidden />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 font-outfit bg-gradient-to-br from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
            {hero.title || 'Abdul Rehman Qureshi'}
          </h1>
          
          <p className="text-slate-400 text-lg md:text-xl leading-relaxed mb-6 font-inter max-w-2xl mx-auto">
            {about.bio || 'Architecting premium AI-integrated platforms and high-performance digital experiences. Building the future of scalable intelligence.'}
          </p>

          {about.skillsSummary && (
            <p className="text-slate-500 text-sm md:text-base leading-relaxed mb-10 font-inter max-w-2xl mx-auto">
              {about.skillsSummary}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href={hero.ctaLink || '#projects'} className="group relative px-8 py-4 rounded-2xl bg-violet-600 text-white font-bold overflow-hidden transition-all hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.8)]">
              <span className="relative z-10 flex items-center gap-2">
                {hero.ctaText || "Explore Architecture"}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-fuchsia-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            
            {social.github && (
              <a href={social.github} target="_blank" rel="noreferrer" className="p-4 rounded-2xl premium-panel text-slate-300 hover:text-violet-400 hover:border-violet-500/50 transition-all group">
                <Github className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </a>
            )}
            {social.linkedin && (
              <a href={social.linkedin} target="_blank" rel="noreferrer" className="p-4 rounded-2xl premium-panel text-slate-300 hover:text-violet-400 hover:border-violet-500/50 transition-all group">
                <Linkedin className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Helper component for floating cards
const FloatingCard = ({ icon, title, delay, className }: { icon: React.ReactNode, title: string, delay: number, className: string }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay }}
      className={className}
    >
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay }}
        className="premium-panel px-3 py-2 md:px-4 md:py-3 rounded-xl flex items-center gap-2 md:gap-3 border-slate-700/50 backdrop-blur-md shadow-xl"
      >
        <div className="text-violet-400">{icon}</div>
        <span className="text-xs md:text-sm font-semibold text-slate-200 whitespace-nowrap">{title}</span>
      </motion.div>
    </motion.div>
  );
};
