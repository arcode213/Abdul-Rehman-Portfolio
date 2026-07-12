import React from 'react';
import { HeroSection } from '@/components/sections/HeroSection';
import { SkillsGrid } from '@/components/sections/SkillsGrid';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { JsonLd } from '@/components/seo/JsonLd';
import { getSettings, getProjects, getSkills, getTestimonials, getExperiences } from '@/lib/api';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export default async function Home() {
  // Fetch data in parallel with error boundaries
  const [settingsRes, featuredRes, skillsRes, testimonialsRes, experiencesRes] = await Promise.all([
    getSettings().catch(() => ({ data: {} })),
    getProjects(undefined, true).catch(() => ({ data: [] })),
    getSkills().catch(() => ({ data: [] })),
    getTestimonials().catch(() => ({ data: [] })),
    getExperiences().catch(() => ({ data: [] })),
  ]);

  const settings = settingsRes.data || {};
  let projects = featuredRes.data || [];
  const skills = skillsRes.data || [];
  const testimonials = testimonialsRes.data || [];
  const experiences = experiencesRes.data || [];

  // Fallback: if nothing is flagged featured, surface the latest projects so the
  // "Featured Architectures" section is never empty for a first-time visitor.
  if (projects.length === 0) {
    const latestRes = await getProjects().catch(() => ({ data: [] }));
    projects = (latestRes.data || []).slice(0, 6);
  }

  const social = settings.socialLinks || {};
  const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: settings.heroSection?.title || 'Abdul Rehman Qureshi',
      jobTitle: settings.heroSection?.subtitle || 'AI Engineer & Full Stack Developer',
      description: settings.aboutSection?.bio,
      url: SITE_URL,
      email: settings.contactInfo?.email,
      knowsAbout: (skills as any[]).map((s) => s.name).filter(Boolean),
      sameAs: [social.github, social.linkedin, social.twitter, social.youtube].filter(Boolean),
    },
  };

  return (
    <div className="max-w-6xl mx-auto px-6 w-full">
      <JsonLd data={profileSchema} />
      <HeroSection settings={settings} />
      <SkillsGrid skills={skills} />
      <ProjectsSection projects={projects} />
      <ExperienceTimeline experience={experiences} />
      <TestimonialsSection testimonials={testimonials} />
      <ContactSection settings={settings} />
      
      <ChatWidget />
    </div>
  );
}
