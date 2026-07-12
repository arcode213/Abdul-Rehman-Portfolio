import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, UploadCloud } from 'lucide-react';
import { settingsApi, mediaApi, type Settings } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { ImageUploadField } from '../components/ui/ImageUploadField';

const inputCls =
  'w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="cms-card p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 space-y-4">
      <h3 className="text-sm font-bold text-white">{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="block text-xs text-zinc-500 font-semibold mb-2">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputCls} />
    </div>
  );
}

export function SettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });
  const [form, setForm] = useState<Settings | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<Settings>) => settingsApi.update(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Settings saved');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  if (isLoading || !form) {
    return <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>;
  }

  const patch = <K extends keyof Settings>(key: K, value: Settings[K]) => setForm({ ...form, [key]: value });

  const handleResume = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      const url = await mediaApi.upload(file, 'resume');
      patch('resumeUrl', url);
      toast.success('Resume uploaded');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Upload failed'));
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-end">
        <button
          onClick={() => saveMutation.mutate(form)}
          disabled={saveMutation.isPending}
          className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-violet-500/20 disabled:opacity-50"
        >
          {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>
      </div>

      <Section title="Site Identity & SEO">
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Brand name (copyright / schema)"
            value={form.siteMeta?.brandName || ''}
            onChange={(v) => patch('siteMeta', { ...form.siteMeta, brandName: v })}
            placeholder="Abdul Rehman Qureshi"
          />
          <Field
            label="Logo text (navbar / footer)"
            value={form.siteMeta?.logoText || ''}
            onChange={(v) => patch('siteMeta', { ...form.siteMeta, logoText: v })}
            placeholder="A.Qureshi"
          />
        </div>
        <Field
          label="SEO title (browser tab / search results)"
          value={form.siteMeta?.seoTitle || ''}
          onChange={(v) => patch('siteMeta', { ...form.siteMeta, seoTitle: v })}
          placeholder="Name | AI Engineer & Full Stack Developer"
        />
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">SEO description</label>
          <textarea
            rows={2}
            value={form.siteMeta?.seoDescription || ''}
            onChange={(e) => patch('siteMeta', { ...form.siteMeta, seoDescription: e.target.value })}
            className={`${inputCls} resize-none`}
          />
        </div>
        <Field
          label="SEO keywords (comma-separated)"
          value={(form.siteMeta?.seoKeywords || []).join(', ')}
          onChange={(v) =>
            patch('siteMeta', {
              ...form.siteMeta,
              seoKeywords: v.split(',').map((s) => s.trim()).filter(Boolean),
            })
          }
          placeholder="AI Engineer, Full Stack Developer, Next.js"
        />
        <Field
          label="Footer tagline"
          value={form.siteMeta?.footerTagline || ''}
          onChange={(v) => patch('siteMeta', { ...form.siteMeta, footerTagline: v })}
          placeholder="Built with Next.js 15 & Gemini AI"
        />
      </Section>

      <Section title="Hero Section">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Title" value={form.heroSection.title} onChange={(v) => patch('heroSection', { ...form.heroSection, title: v })} />
          <Field label="Subtitle" value={form.heroSection.subtitle} onChange={(v) => patch('heroSection', { ...form.heroSection, subtitle: v })} />
        </div>
        <Field
          label="Typewriter phrases (comma-separated)"
          value={form.heroSection.typewriterText.join(', ')}
          onChange={(v) => patch('heroSection', { ...form.heroSection, typewriterText: v.split(',').map((s) => s.trim()).filter(Boolean) })}
        />
        <div className="grid grid-cols-2 gap-4">
          <Field label="CTA text" value={form.heroSection.ctaText} onChange={(v) => patch('heroSection', { ...form.heroSection, ctaText: v })} />
          <Field label="CTA link" value={form.heroSection.ctaLink} onChange={(v) => patch('heroSection', { ...form.heroSection, ctaLink: v })} />
        </div>
      </Section>

      <Section title="About">
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">Bio</label>
          <textarea
            rows={3}
            value={form.aboutSection.bio}
            onChange={(e) => patch('aboutSection', { ...form.aboutSection, bio: e.target.value })}
            className={`${inputCls} resize-none`}
          />
        </div>
        <Field label="Skills summary" value={form.aboutSection.skillsSummary} onChange={(v) => patch('aboutSection', { ...form.aboutSection, skillsSummary: v })} />
        <ImageUploadField
          label="Profile image"
          value={form.aboutSection.profileImageUrl}
          onChange={(url) => patch('aboutSection', { ...form.aboutSection, profileImageUrl: url })}
          folder="profile"
        />
      </Section>

      <Section title="Contact">
        <div className="grid grid-cols-3 gap-4">
          <Field label="Email" value={form.contactInfo.email} onChange={(v) => patch('contactInfo', { ...form.contactInfo, email: v })} />
          <Field label="Phone" value={form.contactInfo.phone || ''} onChange={(v) => patch('contactInfo', { ...form.contactInfo, phone: v })} />
          <Field label="Location" value={form.contactInfo.location || ''} onChange={(v) => patch('contactInfo', { ...form.contactInfo, location: v })} />
        </div>
      </Section>

      <Section title="Social Links">
        <div className="grid grid-cols-2 gap-4">
          <Field label="GitHub" value={form.socialLinks.github || ''} onChange={(v) => patch('socialLinks', { ...form.socialLinks, github: v })} />
          <Field label="LinkedIn" value={form.socialLinks.linkedin || ''} onChange={(v) => patch('socialLinks', { ...form.socialLinks, linkedin: v })} />
          <Field label="Twitter / X" value={form.socialLinks.twitter || ''} onChange={(v) => patch('socialLinks', { ...form.socialLinks, twitter: v })} />
          <Field label="YouTube" value={form.socialLinks.youtube || ''} onChange={(v) => patch('socialLinks', { ...form.socialLinks, youtube: v })} />
        </div>
      </Section>

      <Section title="Resume & Theme">
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">Resume URL</label>
          <div className="flex gap-3">
            <input value={form.resumeUrl || ''} onChange={(e) => patch('resumeUrl', e.target.value)} placeholder="https://…/resume.pdf" className={inputCls} />
            <label className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm rounded-lg cursor-pointer whitespace-nowrap">
              {uploadingResume ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
              Upload
              <input type="file" accept="application/pdf" className="hidden" onChange={handleResume} disabled={uploadingResume} />
            </label>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Primary color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={form.themeConfig.primaryColor}
                onChange={(e) => patch('themeConfig', { ...form.themeConfig, primaryColor: e.target.value })}
                className="w-12 h-11 bg-zinc-950 border border-zinc-800 rounded-lg cursor-pointer"
              />
              <input
                value={form.themeConfig.primaryColor}
                onChange={(e) => patch('themeConfig', { ...form.themeConfig, primaryColor: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Glass intensity</label>
            <select
              value={form.themeConfig.glassmorphicIntensity}
              onChange={(e) => patch('themeConfig', { ...form.themeConfig, glassmorphicIntensity: e.target.value as Settings['themeConfig']['glassmorphicIntensity'] })}
              className={inputCls}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
      </Section>
    </div>
  );
}
