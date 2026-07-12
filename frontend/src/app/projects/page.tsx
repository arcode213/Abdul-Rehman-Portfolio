import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight, Github, ExternalLink } from 'lucide-react';
import { getProjects, getCategories } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Projects | Abdul Rehman Qureshi',
  description: 'A complete deck of engineered systems — full-stack platforms, AI integrations, and high-performance architectures.',
};

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Project {
  _id: string;
  title: string;
  slug: string;
  description: string;
  coverImageUrl?: string;
  techStack?: string[];
  githubUrl?: string;
  liveUrl?: string;
}

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  const [projectsRes, categoriesRes] = await Promise.all([
    getProjects(category).catch(() => ({ data: [] })),
    getCategories().catch(() => ({ data: [] })),
  ]);

  const projects: Project[] = projectsRes.data || [];
  const categories: Category[] = categoriesRes.data || [];

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 w-full">
      <Link
        href="/#projects"
        className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 font-medium mb-12 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>

      <header className="mb-12">
        <h1 className="text-4xl md:text-6xl font-extrabold font-outfit text-white mb-6 tracking-tight">
          All Systems
        </h1>
        <div className="w-24 h-1.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full shadow-[0_0_20px_rgba(139,92,246,0.6)]" />
      </header>

      {/* Category filter */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-14">
          <FilterChip href="/projects" label="All" active={!category} />
          {categories.map((cat) => (
            <FilterChip
              key={cat._id}
              href={`/projects?category=${cat.slug}`}
              label={cat.name}
              active={category === cat.slug}
            />
          ))}
        </div>
      )}

      {projects.length === 0 ? (
        <div className="text-center py-20 text-slate-500 premium-panel rounded-3xl">
          No projects found{category ? ' in this category' : ''}. Please add systems in the CMS.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project) => (
            <article
              key={project._id}
              className="premium-panel rounded-[2rem] overflow-hidden flex flex-col border border-slate-800 group"
            >
              <Link href={`/projects/${project.slug}`} className="block relative h-56 overflow-hidden bg-slate-900">
                {project.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.coverImageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-950 flex items-center justify-center">
                    <span className="text-slate-700 font-mono text-xs tracking-widest uppercase">No Image</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
              </Link>

              <div className="p-8 flex flex-col flex-1">
                <div className="flex flex-wrap gap-2 mb-5">
                  {project.techStack?.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-lg bg-slate-800/50 border border-slate-700/50 text-[11px] text-violet-200 font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <h2 className="text-2xl font-extrabold font-outfit text-white mb-3 group-hover:text-violet-400 transition-colors">
                  <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                </h2>

                <p className="text-slate-400 leading-relaxed mb-6 line-clamp-3 font-inter">
                  {project.description}
                </p>

                <div className="flex items-center gap-4 mt-auto pt-2">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-white transition-colors"
                      aria-label="Source code"
                    >
                      <Github className="w-5 h-5" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-violet-400 transition-colors"
                      aria-label="Live site"
                    >
                      <ExternalLink className="w-5 h-5" />
                    </a>
                  )}
                  <Link
                    href={`/projects/${project.slug}`}
                    className="ml-auto flex items-center gap-1.5 text-fuchsia-400 text-sm font-bold hover:text-fuchsia-300 transition-colors"
                  >
                    Case Study <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`px-5 py-2 rounded-xl text-sm font-semibold border transition-all ${
        active
          ? 'bg-violet-600 text-white border-violet-500 shadow-[0_0_20px_-6px_rgba(139,92,246,0.8)]'
          : 'premium-panel text-slate-300 border-slate-700/50 hover:text-violet-300 hover:border-violet-500/40'
      }`}
    >
      {label}
    </Link>
  );
}
