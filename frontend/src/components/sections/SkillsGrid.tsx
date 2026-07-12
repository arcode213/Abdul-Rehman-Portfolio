'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Layout, Server, Database, Code, Brain } from 'lucide-react';

const getCategoryIcon = (category: string) => {
  const cat = category.toLowerCase();
  if (cat.includes('ai') || cat.includes('machine learning')) return <Brain className="w-6 h-6 text-fuchsia-400" />;
  if (cat.includes('front')) return <Layout className="w-6 h-6 text-emerald-400" />;
  if (cat.includes('back') || cat.includes('api')) return <Server className="w-6 h-6 text-blue-400" />;
  if (cat.includes('data')) return <Database className="w-6 h-6 text-violet-400" />;
  return <Code className="w-6 h-6 text-slate-400" />;
};

export const SkillsGrid = ({ skills }: { skills: any[] }) => {
  const categories = skills?.reduce((acc: any, skill: any) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  const catKeys = categories ? Object.keys(categories) : [];
  const [activeNode, setActiveNode] = useState<string | null>(null);

  return (
    <section id="skills" className="py-24 relative z-10">
      <div className="mb-16 text-center">
        <h2 className="text-4xl md:text-5xl font-extrabold font-outfit text-white mb-6 tracking-tight">Capability Ecosystem</h2>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg">An interactive map of my technical architecture and engineering proficiencies.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
        {catKeys.map((cat, index) => (
          <motion.div
            key={cat}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            onMouseEnter={() => setActiveNode(cat)}
            onMouseLeave={() => setActiveNode(null)}
            className={`premium-panel p-8 rounded-3xl group transition-all duration-500 relative overflow-hidden ${activeNode === cat ? 'ring-1 ring-violet-500/40 scale-[1.02]' : ''}`}
          >
            {/* Background Ambient Glow */}
            <div className={`absolute -inset-20 bg-gradient-to-br from-violet-600/10 to-fuchsia-600/10 blur-3xl rounded-full transition-opacity duration-700 ${activeNode === cat ? 'opacity-100' : 'opacity-0'} pointer-events-none`} />
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 rounded-2xl bg-slate-800/40 border border-slate-700/50 shadow-inner">
                  {getCategoryIcon(cat)}
                </div>
                <h3 className="text-white font-bold text-xl font-outfit tracking-wide">{cat}</h3>
              </div>
              
              <div className="flex flex-wrap gap-3">
                {categories[cat].map((skill: any, i: number) => (
                  <motion.div
                    key={skill._id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="px-4 py-2 rounded-xl bg-slate-800/30 border border-slate-700/50 text-slate-300 text-sm font-medium hover:bg-violet-600/20 hover:text-violet-300 hover:border-violet-500/50 transition-all cursor-default flex items-center gap-2 group/skill"
                  >
                    <span>{skill.name}</span>
                    {activeNode === cat && (
                      <span className="text-[10px] text-violet-400/80 font-mono tracking-tighter opacity-0 group-hover/skill:opacity-100 transition-opacity">
                        {skill.proficiency}%
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {(!skills || skills.length === 0) && (
        <div className="text-center py-12 text-slate-500 premium-panel rounded-2xl max-w-lg mx-auto mt-10">
          No capabilities found. Please sync with CMS.
        </div>
      )}
    </section>
  );
};
