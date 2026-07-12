import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, X } from 'lucide-react';
import { projectApi, categoryApi, type Project, type ProjectInput, type Category } from '../../services/api';
import { getApiErrorMessage } from '../../lib/apiClient';
import { toast } from '../../store/toast';
import { TiptapEditor } from '../Editor/TiptapEditor';
import { ImageUploadField } from '../ui/ImageUploadField';

interface ProjectFormProps {
  project: Project | null;
  onSaved: () => void;
  onCancel: () => void;
}

const inputCls = 'w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500';

export function ProjectForm({ project, onSaved, onCancel }: ProjectFormProps) {
  const qc = useQueryClient();
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: categoryApi.list });

  const initialCategoryIds = (project?.categories || []).map((c) => (typeof c === 'string' ? c : c._id));

  const [title, setTitle] = useState(project?.title || '');
  const [description, setDescription] = useState(project?.description || '');
  const [richTextContent, setRichTextContent] = useState(project?.richTextContent || '');
  const [coverImageUrl, setCoverImageUrl] = useState(project?.coverImageUrl || '');
  const [techStack, setTechStack] = useState((project?.techStack || []).join(', '));
  const [galleryUrls, setGalleryUrls] = useState((project?.galleryUrls || []).join('\n'));
  const [githubUrl, setGithubUrl] = useState(project?.githubUrl || '');
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl || '');
  const [isFeatured, setIsFeatured] = useState(project?.isFeatured || false);
  const [selectedCats, setSelectedCats] = useState<string[]>(initialCategoryIds);
  const [metaTitle, setMetaTitle] = useState(project?.seoMetadata?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(project?.seoMetadata?.metaDescription || '');
  const [keywords, setKeywords] = useState((project?.seoMetadata?.keywords || []).join(', '));
  const [newCategory, setNewCategory] = useState('');

  const createCategory = useMutation({
    mutationFn: () => categoryApi.create({ name: newCategory }),
    onSuccess: (cat) => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      setSelectedCats((prev) => [...prev, cat._id]);
      setNewCategory('');
      toast.success('Category added');
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const save = useMutation({
    mutationFn: () => {
      const payload: ProjectInput = {
        title,
        description,
        richTextContent,
        coverImageUrl,
        techStack: techStack.split(',').map((t) => t.trim()).filter(Boolean),
        galleryUrls: galleryUrls.split('\n').map((u) => u.trim()).filter(Boolean),
        categories: selectedCats,
        githubUrl: githubUrl || undefined,
        liveUrl: liveUrl || undefined,
        isFeatured,
        seoMetadata: {
          metaTitle: metaTitle || undefined,
          metaDescription: metaDescription || undefined,
          keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
        },
      };
      return project ? projectApi.update(project._id, payload) : projectApi.create(payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success(project ? 'Project updated' : 'Project created');
      onSaved();
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const toggleCat = (id: string) =>
    setSelectedCats((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!coverImageUrl) {
          toast.error('A cover image is required');
          return;
        }
        save.mutate();
      }}
      className="space-y-5"
    >
      <div>
        <label className="block text-xs text-zinc-500 font-semibold mb-2">Title</label>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="AI Copilot Engine" />
      </div>

      <div>
        <label className="block text-xs text-zinc-500 font-semibold mb-2">Short description</label>
        <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputCls} resize-none`} />
      </div>

      <ImageUploadField label="Cover image (required)" value={coverImageUrl} onChange={setCoverImageUrl} folder="projects" />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">GitHub URL</label>
          <input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className={inputCls} placeholder="https://github.com/…" />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">Live URL</label>
          <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} className={inputCls} placeholder="https://…" />
        </div>
      </div>

      <div>
        <label className="block text-xs text-zinc-500 font-semibold mb-2">Tech stack (comma-separated)</label>
        <input value={techStack} onChange={(e) => setTechStack(e.target.value)} className={inputCls} placeholder="Next.js, OpenAI, Redis" />
      </div>

      <div>
        <label className="block text-xs text-zinc-500 font-semibold mb-2">Gallery image URLs (one per line)</label>
        <textarea rows={2} value={galleryUrls} onChange={(e) => setGalleryUrls(e.target.value)} className={`${inputCls} resize-none font-mono text-xs`} />
      </div>

      <div>
        <label className="block text-xs text-zinc-500 font-semibold mb-2">Categories</label>
        <div className="flex flex-wrap gap-2 mb-3">
          {categories?.map((c: Category) => (
            <button
              type="button"
              key={c._id}
              onClick={() => toggleCat(c._id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                selectedCats.includes(c._id)
                  ? 'bg-violet-600/20 border-violet-600/40 text-violet-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              {c.name}
            </button>
          ))}
          {(!categories || categories.length === 0) && <span className="text-xs text-zinc-600">No categories yet.</span>}
        </div>
        <div className="flex gap-2">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="New category name"
            className={`${inputCls} flex-1`}
          />
          <button
            type="button"
            onClick={() => newCategory.trim() && createCategory.mutate()}
            disabled={createCategory.isPending || !newCategory.trim()}
            className="flex items-center gap-1.5 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm rounded-lg disabled:opacity-50"
          >
            {createCategory.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add
          </button>
        </div>
      </div>

      <div>
        <label className="block text-xs text-zinc-500 font-semibold mb-2">Case study content</label>
        <TiptapEditor content={richTextContent} onChange={setRichTextContent} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">SEO meta title</label>
          <input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">SEO meta description</label>
          <input value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div>
        <label className="block text-xs text-zinc-500 font-semibold mb-2">SEO keywords (comma-separated)</label>
        <input value={keywords} onChange={(e) => setKeywords(e.target.value)} className={inputCls} placeholder="ai, rag, nextjs" />
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-300">
        <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-violet-500 w-4 h-4" />
        Featured (shown on homepage)
      </label>

      <div className="flex justify-end gap-3 pt-2 border-t border-zinc-800">
        <button type="button" onClick={onCancel} className="flex items-center gap-1.5 px-4 py-2 text-sm text-zinc-300 hover:text-white rounded-lg">
          <X className="w-4 h-4" /> Cancel
        </button>
        <button
          type="submit"
          disabled={save.isPending}
          className="flex items-center gap-2 px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg disabled:opacity-50"
        >
          {save.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          {project ? 'Save Project' : 'Create Project'}
        </button>
      </div>
    </form>
  );
}
