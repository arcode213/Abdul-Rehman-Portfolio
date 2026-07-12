'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, ChevronLeft, ChevronRight, Star, ExternalLink } from 'lucide-react';

export const TestimonialsSection = ({ testimonials }: { testimonials: any[] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!testimonials || testimonials.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));
  };

  const current = testimonials[currentIndex];

  return (
    <section className="py-24 relative z-10">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-violet-600/10 rounded-[100%] blur-[120px] pointer-events-none" />

      <h2 className="text-4xl md:text-5xl font-extrabold font-outfit text-center text-white mb-16 tracking-tight">
        Industry <span className="text-violet-400">Feedback</span>
      </h2>

      <div className="max-w-4xl mx-auto relative px-4 md:px-12">
        <div className="absolute top-0 left-0 text-violet-500/10 pointer-events-none">
          <Quote className="w-32 h-32 rotate-180" />
        </div>
        
        <div className="premium-panel p-8 md:p-16 rounded-[2.5rem] relative z-10 border border-slate-800/60 shadow-[0_0_50px_-15px_rgba(139,92,246,0.15)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center text-center"
            >
              <div className="flex gap-1 mb-8">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-6 h-6 ${i < current.rating ? 'fill-violet-400 text-violet-400' : 'fill-slate-800 text-slate-800'}`} 
                  />
                ))}
              </div>
              
              <p className="text-2xl md:text-3xl text-slate-200 leading-relaxed font-outfit mb-12 max-w-3xl font-medium tracking-wide">
                "{current.testimonialText}"
              </p>
              
              <div className="flex items-center gap-5">
                {current.clientAvatarUrl ? (
                  <img src={current.clientAvatarUrl} alt={current.clientName} className="w-16 h-16 rounded-full border-2 border-violet-500/30 object-cover shadow-lg" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-400 font-bold font-outfit text-xl shadow-inner">
                    {current.clientName.charAt(0)}
                  </div>
                )}
                <div className="text-left">
                  <h4 className="text-white font-bold text-lg tracking-wide">{current.clientName}</h4>
                  <p className="text-slate-400 text-sm font-semibold">{current.clientRole} at {current.clientCompany}</p>
                </div>
              </div>

              {current.projectLink && (
                <a
                  href={current.projectLink}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/60 hover:bg-violet-600 border border-slate-700 hover:border-violet-500 text-slate-300 hover:text-white text-sm font-semibold transition-all"
                >
                  View project
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="flex justify-center items-center gap-6 mt-12">
          <button 
            onClick={handlePrev}
            className="p-4 rounded-full bg-slate-800/50 hover:bg-violet-600 text-slate-400 hover:text-white transition-all border border-slate-700 shadow-md group"
          >
            <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          </button>
          <div className="flex gap-3">
            {testimonials.map((_, i) => (
              <button 
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === currentIndex ? 'bg-violet-500 w-10 shadow-[0_0_10px_rgba(139,92,246,0.5)]' : 'bg-slate-700 w-2.5 hover:bg-slate-500'}`}
              />
            ))}
          </div>
          <button 
            onClick={handleNext}
            className="p-4 rounded-full bg-slate-800/50 hover:bg-violet-600 text-slate-400 hover:text-white transition-all border border-slate-700 shadow-md group"
          >
            <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </section>
  );
};
