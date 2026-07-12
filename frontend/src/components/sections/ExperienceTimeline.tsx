'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Workflow } from 'lucide-react';

export const ExperienceTimeline = ({ experience }: { experience?: any[] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  // Experience is fully CMS-driven — no demo/placeholder data. When the admin
  // panel has no Experience records, the section renders nothing rather than
  // showing invented entries. (Hooks run first so this early return is safe.)
  const timeline = experience && experience.length > 0 ? experience : [];
  if (timeline.length === 0) return null;

  return (
    <section id="experience" className="py-24 relative z-10">
      <div className="mb-20 text-center">
        <h2 className="text-4xl md:text-5xl font-extrabold font-outfit text-white mb-6 tracking-tight flex items-center justify-center gap-4">
          <Workflow className="w-10 h-10 text-violet-400" />
          Evolution Roadmap
        </h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg font-inter">Tracking the architectural progression and impact milestones across my career.</p>
      </div>

      <div ref={containerRef} className="relative max-w-4xl mx-auto px-4 md:px-0">
        {/* Animated connecting line */}
        <div className="absolute left-[27px] md:left-1/2 top-0 bottom-0 w-1 bg-slate-800 md:-translate-x-1/2 rounded-full overflow-hidden">
          <motion.div 
            style={{ height: lineHeight }} 
            className="w-full bg-gradient-to-b from-violet-500 via-fuchsia-500 to-emerald-500 shadow-[0_0_15px_rgba(139,92,246,0.8)]"
          />
        </div>

        <div className="space-y-16 md:space-y-24">
          {timeline.map((item, index) => {
            const isEven = index % 2 === 0;
            return (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className={`relative flex flex-col md:flex-row items-center ${isEven ? 'md:flex-row-reverse' : ''} group`}
              >
                {/* Timeline Node Center */}
                <div className="absolute left-[27px] md:left-1/2 md:-translate-x-1/2 w-10 h-10 rounded-full bg-slate-950 border-4 border-slate-800 z-10 flex items-center justify-center group-hover:border-violet-500 group-hover:scale-125 transition-all duration-500 shadow-xl overflow-hidden -translate-x-[18px] md:translate-x-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-600 group-hover:bg-violet-400 transition-colors" />
                </div>

                {/* Content Panel */}
                <div className={`w-full md:w-[45%] pl-16 md:pl-0 ${isEven ? 'md:pr-12 md:text-right' : 'md:pl-12 text-left'}`}>
                  <div className="premium-panel p-8 rounded-3xl hover:border-violet-500/30 transition-all duration-500 hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.2)]">
                    <div className={`flex flex-col mb-4 ${isEven ? 'md:items-end' : 'md:items-start'}`}>
                      <span className="px-4 py-1.5 rounded-full bg-violet-900/30 border border-violet-500/20 text-violet-300 text-[10px] font-bold tracking-widest uppercase mb-4 shadow-inner inline-block">
                        {item.duration}
                      </span>
                      <h3 className="text-2xl font-extrabold font-outfit text-white group-hover:text-fuchsia-400 transition-colors mb-1">{item.role}</h3>
                      <p className="text-slate-400 font-semibold">{item.company}</p>
                    </div>
                    
                    <p className="text-slate-400 leading-relaxed mb-6 font-inter text-sm md:text-base">
                      {item.description}
                    </p>
                    
                    <div className={`flex flex-wrap gap-2 ${isEven ? 'md:justify-end' : 'justify-start'}`}>
                      {(item.tags || []).map((tag: string) => (
                        <span key={tag} className="px-3 py-1.5 rounded-xl bg-slate-800/50 border border-slate-700 text-xs text-slate-300 font-mono shadow-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
