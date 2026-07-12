'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2 } from 'lucide-react';
import { sendMessage } from '@/lib/api';

interface ContactSettings {
  contactInfo?: { email?: string; phone?: string; location?: string };
}

export const ContactSection = ({ settings }: { settings?: ContactSettings }) => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', messageText: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const contactEmail = settings?.contactInfo?.email || 'contact@example.com';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await sendMessage(formData);
      setStatus('success');
      setFormData({ name: '', email: '', subject: '', messageText: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="py-24 relative z-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <h2 className="text-4xl md:text-6xl font-extrabold font-outfit text-white mb-8 tracking-tight leading-tight">
            Let's build something <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">extraordinary.</span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed mb-10 font-inter">
            Whether you have a project in mind, a question about my architecture, or just want to connect, my inbox is always open. The message will be analyzed by my AI agent and sent directly to me.
          </p>
          <div className="flex items-center gap-5 text-slate-300 premium-panel p-6 rounded-2xl w-max">
            <div className="w-14 h-14 rounded-full bg-violet-500/10 flex items-center justify-center text-violet-400 shadow-inner">
              <Send className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 tracking-widest uppercase mb-1">Direct Communications</p>
              <a href={`mailto:${contactEmail}`} className="font-semibold font-mono text-slate-200 hover:text-violet-300 transition-colors">{contactEmail}</a>
            </div>
          </div>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="premium-panel p-10 rounded-[2.5rem] flex flex-col gap-6 relative overflow-hidden shadow-[0_0_40px_-10px_rgba(139,92,246,0.1)]"
        >
          {status === 'success' && (
            <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-xl z-10 flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(52,211,153,0.3)]">
                <Send className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-3 font-outfit">Message Received</h3>
              <p className="text-slate-400 text-lg">My AI assistant is analyzing your inquiry. I'll get back to you shortly.</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold tracking-wider text-slate-400 uppercase">Name</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="bg-slate-950/50 border border-slate-800 rounded-xl px-5 py-4 text-slate-200 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all font-inter"
                placeholder="John Doe"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold tracking-wider text-slate-400 uppercase">Email</label>
              <input 
                required
                type="email" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                className="bg-slate-950/50 border border-slate-800 rounded-xl px-5 py-4 text-slate-200 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all font-inter"
                placeholder="john@example.com"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold tracking-wider text-slate-400 uppercase">Subject</label>
            <input 
              required
              type="text" 
              value={formData.subject}
              onChange={e => setFormData({...formData, subject: e.target.value})}
              className="bg-slate-950/50 border border-slate-800 rounded-xl px-5 py-4 text-slate-200 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all font-inter"
              placeholder="Freelance Project / Hiring"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold tracking-wider text-slate-400 uppercase">Message</label>
            <textarea 
              required
              rows={4}
              value={formData.messageText}
              onChange={e => setFormData({...formData, messageText: e.target.value})}
              className="bg-slate-950/50 border border-slate-800 rounded-xl px-5 py-4 text-slate-200 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all resize-none font-inter"
              placeholder="Tell me about your project..."
            />
          </div>
          
          <button 
            disabled={status === 'loading'}
            type="submit" 
            className="mt-4 w-full py-5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-lg hover:opacity-90 hover:scale-[1.02] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:hover:scale-100 shadow-[0_0_20px_rgba(139,92,246,0.3)]"
          >
            {status === 'loading' ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
            {status === 'loading' ? 'Processing...' : 'Transmit Message'}
          </button>
          
          {status === 'error' && (
            <p className="text-red-400 text-sm text-center mt-2 font-medium">Failed to establish connection. Please try again later.</p>
          )}
        </motion.form>
      </div>
    </section>
  );
};
