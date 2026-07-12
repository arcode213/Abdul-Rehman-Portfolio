import React from 'react';
import { getBlogBySlug } from '@/lib/api';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, User, Clock } from 'lucide-react';
import Link from 'next/link';
import { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getBlogBySlug(slug).catch(() => ({ data: null }));

  if (!data) return { title: 'Article Not Found' };

  return {
    title: data.seoMetadata?.metaTitle || `${data.title} | Blog`,
    description: data.seoMetadata?.metaDescription || data.summary,
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: blog } = await getBlogBySlug(slug).catch(() => ({ data: null }));

  if (!blog) {
    notFound();
  }

  // Calculate estimated reading time (rough approximation)
  const wordCount = blog.markdownContent ? blog.markdownContent.replace(/<[^>]*>?/gm, '').split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: blog.title,
    description: blog.summary,
    image: blog.coverImageUrl,
    keywords: (blog.tags || []).join(', '),
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt,
    author: { '@type': 'Person', name: 'Abdul Rehman Qureshi' },
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 w-full">
      <JsonLd data={articleSchema} />
      <Link href="/blog" className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Blog
      </Link>

      <header className="mb-12 text-center md:text-left">
        {blog.tags?.[0] && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold mb-6">
            {blog.tags[0]}
          </div>
        )}

        <h1 className="text-3xl md:text-5xl font-extrabold font-outfit text-white mb-6 leading-tight">
          {blog.title}
        </h1>

        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 md:gap-8 text-sm text-slate-400 font-mono pb-8 border-b border-slate-800">
           <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
           <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {readingTime} min read</span>
           <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> Abdul Rehman</span>
        </div>
      </header>

      {blog.coverImageUrl && (
        <div className="w-full aspect-video rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 mb-12 shadow-xl">
          <img src={blog.coverImageUrl} alt={blog.title} className="w-full h-full object-cover" />
        </div>
      )}

      {blog.markdownContent && (
        <article className="prose prose-invert prose-slate max-w-none prose-headings:font-outfit prose-headings:text-slate-200 prose-a:text-cyan-400 hover:prose-a:text-cyan-300 prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-800 prose-img:rounded-xl">
          <div dangerouslySetInnerHTML={{ __html: blog.markdownContent }} />
        </article>
      )}

      {!blog.markdownContent && (
        <div className="text-center py-12 glass-panel rounded-2xl text-slate-500 border border-slate-800 border-dashed">
          Content is empty.
        </div>
      )}
    </div>
  );
}
