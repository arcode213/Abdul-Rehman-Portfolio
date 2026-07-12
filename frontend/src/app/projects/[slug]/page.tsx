import React from 'react';
import { getProjectBySlug } from '@/lib/api';
import { notFound } from 'next/navigation';
import { ArrowLeft, Github, ExternalLink, Calendar, Code2 } from 'lucide-react';
import Link from 'next/link';
import { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getProjectBySlug(slug).catch(() => ({ data: null }));

  if (!data) return { title: 'Project Not Found' };

  return {
    title: data.seoMetadata?.metaTitle || `${data.title} | Case Study`,
    description: data.seoMetadata?.metaDescription || data.description,
    keywords: data.seoMetadata?.keywords,
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: project } = await getProjectBySlug(slug).catch(() => ({ data: null }));

  if (!project) {
    notFound();
  }

  const projectSchema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.description,
    image: project.coverImageUrl,
    keywords: (project.techStack || []).join(', '),
    url: project.liveUrl || undefined,
    codeRepository: project.githubUrl || undefined,
    dateCreated: project.createdAt,
    author: { '@type': 'Person', name: 'Abdul Rehman Qureshi' },
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 w-full">
      <JsonLd data={projectSchema} />
      <Link href="/#projects" className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-medium mb-12 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Portfolio
      </Link>

      <header className="mb-16">
        <div className="flex flex-wrap gap-2 mb-6">
          {project.techStack?.map((tech: string) => (
            <span key={tech} className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-300 font-mono">
              {tech}
            </span>
          ))}
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold font-outfit text-white mb-6">
          {project.title}
        </h1>
        
        <p className="text-xl text-slate-400 leading-relaxed mb-8 max-w-3xl">
          {project.description}
        </p>
        
        <div className="flex flex-wrap items-center gap-6 pb-8 border-b border-slate-800">
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-all">
              <Github className="w-5 h-5" /> View Source
            </a>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 text-sm font-bold transition-all">
              <ExternalLink className="w-5 h-5" /> Live Project
            </a>
          )}
          
          <div className="flex items-center gap-4 ml-auto text-sm text-slate-500 font-mono">
             <span className="flex items-center gap-1.5"><Code2 className="w-4 h-4" /> Architecture</span>
             <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {new Date(project.createdAt).getFullYear()}</span>
          </div>
        </div>
      </header>

      {project.coverImageUrl && (
        <div className="w-full aspect-video rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 mb-16 shadow-2xl">
          <img src={project.coverImageUrl} alt={project.title} className="w-full h-full object-cover" />
        </div>
      )}

      {project.richTextContent && (
        <article className="prose prose-invert prose-slate max-w-none prose-headings:font-outfit prose-headings:text-slate-200 prose-a:text-cyan-400 hover:prose-a:text-cyan-300">
          <div dangerouslySetInnerHTML={{ __html: project.richTextContent }} />
        </article>
      )}

      {!project.richTextContent && (
        <div className="text-center py-12 glass-panel rounded-2xl text-slate-500 border border-slate-800 border-dashed">
          Detailed case study content is not available for this project.
        </div>
      )}
    </div>
  );
}
