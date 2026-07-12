import React from 'react';
import { getBlogs } from '@/lib/api';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Blog | AI & Architecture Insights',
  description: 'Technical writing on AI Engineering, System Design, and Full Stack Development.',
};

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  const { data: blogs } = await getBlogs(tag).catch(() => ({ data: [] }));

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 w-full">
      <div className="mb-16">
        <h1 className="text-4xl md:text-5xl font-extrabold font-outfit text-white mb-4">
          Technical <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Insights</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl">
          Deep dives into AI integration, system architecture, performance optimization, and modern web development.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {(!blogs || blogs.length === 0) && (
          <div className="col-span-full text-center py-12 glass-panel rounded-2xl text-slate-500">
            No articles published yet. Check back soon!
          </div>
        )}

        {blogs?.map((blog: any) => (
          <Link href={`/blog/${blog.slug}`} key={blog._id} className="group h-full flex">
            <article className="glass-panel p-6 rounded-3xl border border-slate-800 hover:border-cyan-500/30 transition-all duration-300 flex flex-col h-full w-full">
              {blog.coverImageUrl ? (
                <div className="w-full aspect-video rounded-xl overflow-hidden mb-6 bg-slate-900">
                  <img src={blog.coverImageUrl} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              ) : (
                <div className="w-full aspect-video rounded-xl overflow-hidden mb-6 bg-slate-800/50 flex items-center justify-center border border-slate-700/50">
                  <span className="text-slate-600 font-mono text-sm">{blog.tags?.[0] || 'Article'}</span>
                </div>
              )}

              <div className="flex items-center gap-3 text-xs text-cyan-400 mb-4 font-mono">
                {blog.tags?.[0] && (
                  <span className="px-2.5 py-1 rounded-md bg-cyan-500/10 border border-cyan-500/20">{blog.tags[0]}</span>
                )}
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>

              <h2 className="text-xl font-bold font-outfit text-slate-100 mb-3 group-hover:text-cyan-400 transition-colors">
                {blog.title}
              </h2>

              <p className="text-slate-400 text-sm leading-relaxed mb-6 flex-grow">
                {blog.summary}
              </p>
              
              <div className="flex items-center text-sm font-semibold text-slate-300 group-hover:text-white transition-colors mt-auto pt-4 border-t border-slate-800">
                Read Article <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </div>
            </article>
          </Link>
        ))}
      </div>
    </div>
  );
}
