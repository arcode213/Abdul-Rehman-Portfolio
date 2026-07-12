'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Github, ArrowRight, Activity, Users, Zap } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export const ProjectsSection = ({ projects }: { projects: any[] }) => {
  return (
    <section id="projects" className="py-24 relative z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
        <div>
          <h2 className="text-4xl md:text-5xl font-extrabold font-outfit text-white mb-6 tracking-tight">Featured Architectures</h2>
          <div className="w-24 h-1.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full shadow-[0_0_20px_rgba(139,92,246,0.6)]" />
        </div>
        <Link href="/projects" className="text-violet-400 hover:text-violet-300 font-bold flex items-center gap-2 group transition-colors px-6 py-3 rounded-xl premium-panel">
          Explore All Systems
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="space-y-16 lg:space-y-24">
        {(!projects || projects.length === 0) && (
          <div className="text-center py-12 text-slate-500 premium-panel rounded-3xl">
            No projects found. Please add featured systems in the CMS.
          </div>
        )}

        {projects?.map((project, index) => (
          <motion.article 
            key={project._id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`premium-panel rounded-[2rem] overflow-hidden flex flex-col ${index % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'} border border-slate-800 hover:border-violet-500/30 transition-all duration-700 group`}
          >
            {/* Image Side with Rich Hover Effects */}
            <div className="w-full lg:w-1/2 h-80 lg:h-auto relative overflow-hidden bg-slate-900 flex-shrink-0">
              <div className="absolute inset-0 bg-violet-900/20 mix-blend-overlay group-hover:opacity-0 transition-opacity z-10 duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60 z-10" />
              
              {project.coverImageUrl ? (
                <img 
                  src={project.coverImageUrl} 
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-105 group-hover:rotate-1 transition-all duration-700 ease-out"
                />
              ) : (
                <div className="w-full h-full bg-slate-950 flex items-center justify-center">
                  <span className="text-slate-700 font-mono text-sm tracking-widest uppercase">No Architecture Image</span>
                </div>
              )}

              {/* Hover Metrics Reveal overlay */}
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 opacity-0 group-hover:opacity-100 bg-slate-950/80 backdrop-blur-sm transition-all duration-500 translate-y-8 group-hover:translate-y-0">
                <div className="flex gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <Activity className="w-6 h-6 text-emerald-400" />
                    <span className="text-white font-bold text-lg">99.9%</span>
                    <span className="text-slate-400 text-xs tracking-wider uppercase">Uptime</span>
                  </div>
                  <div className="w-px h-12 bg-slate-700/50" />
                  <div className="flex flex-col items-center gap-2">
                    <Users className="w-6 h-6 text-violet-400" />
                    <span className="text-white font-bold text-lg">10k+</span>
                    <span className="text-slate-400 text-xs tracking-wider uppercase">Users</span>
                  </div>
                  <div className="w-px h-12 bg-slate-700/50" />
                  <div className="flex flex-col items-center gap-2">
                    <Zap className="w-6 h-6 text-fuchsia-400" />
                    <span className="text-white font-bold text-lg">&lt;50ms</span>
                    <span className="text-slate-400 text-xs tracking-wider uppercase">Latency</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Side */}
            <div className="w-full lg:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center relative">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-[150px] leading-none font-black font-outfit pointer-events-none text-white tracking-tighter">
                0{index + 1}
              </div>
              
              <div className="flex flex-wrap gap-2 mb-8 relative z-10">
                {project.techStack?.slice(0, 5).map((tech: string) => (
                  <span key={tech} className="px-4 py-1.5 rounded-xl bg-slate-800/50 border border-slate-700/50 text-xs text-violet-200 font-mono shadow-inner">
                    {tech}
                  </span>
                ))}
              </div>

              <h3 className="text-3xl md:text-4xl font-extrabold font-outfit text-white mb-6 group-hover:text-violet-400 transition-colors tracking-tight relative z-10">
                {project.title}
              </h3>
              
              <p className="text-slate-400 text-lg leading-relaxed mb-10 relative z-10 font-inter">
                {project.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-auto relative z-10">
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-3 rounded-xl premium-panel text-sm font-bold text-slate-300 hover:text-white hover:border-violet-500/50 transition-all">
                    <Github className="w-5 h-5" /> Source
                  </a>
                )}
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600/10 border border-violet-500/30 text-sm font-bold text-violet-400 hover:bg-violet-600 hover:text-white transition-all">
                    <ExternalLink className="w-5 h-5" /> Live System
                  </a>
                )}
                <Link href={`/projects/${project.slug}`} className="ml-auto flex items-center gap-2 text-fuchsia-400 text-sm font-bold hover:text-fuchsia-300 group/link transition-colors">
                  Read Case Study
                  <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
};
