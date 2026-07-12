import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileEdit, Save, ArrowLeft, Trash2, Loader2 } from 'lucide-react';
import { blogApi, type Blog, type BlogInput } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { TiptapEditor } from '../components/Editor/TiptapEditor';
import { ImageUploadField } from '../components/ui/ImageUploadField';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const inputCls = 'w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500';

function BlogEditor({ blog, onDone, onCancel }: { blog: Blog | null; onDone: () => void; onCancel: () => void }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(blog?.title || '');
  const [summary, setSummary] = useState(blog?.summary || '');
  const [coverImageUrl, setCoverImageUrl] = useState(blog?.coverImageUrl || '');
  const [tags, setTags] = useState((blog?.tags || []).join(', '));
  const [content, setContent] = useState(blog?.markdownContent || '<p>Start writing…</p>');
  const [metaTitle, setMetaTitle] = useState(blog?.seoMetadata?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(blog?.seoMetadata?.metaDescription || '');
  const [keywords, setKeywords] = useState((blog?.seoMetadata?.keywords || []).join(', '));

  const save = useMutation({
    mutationFn: (status: 'draft' | 'published') => {
      const payload: BlogInput = {
        title,
        summary,
        coverImageUrl,
        markdownContent: content,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        status,
        seoMetadata: {
          metaTitle: metaTitle || undefined,
          metaDescription: metaDescription || undefined,
          keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean),
        },
      };
      return blog ? blogApi.update(blog._id, payload) : blogApi.create(payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['blogs'] });
      toast.success('Saved');
      onDone();
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const submit = (status: 'draft' | 'published') => {
    if (!title || !summary || !coverImageUrl) {
      toast.error('Title, summary, and cover image are required');
      return;
    }
    save.mutate(status);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <button onClick={onCancel} className="flex items-center gap-2 px-3 py-2 text-zinc-400 hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to list
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={() => submit('draft')}
            disabled={save.isPending}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium rounded-lg disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            onClick={() => submit('published')}
            disabled={save.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            {save.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Publish
          </button>
        </div>
      </div>

      <div className="cms-card p-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 space-y-5">
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Next.js 15 Server Components Guide" className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">Summary</label>
          <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className={`${inputCls} resize-none`} />
        </div>
        <ImageUploadField label="Cover image (required)" value={coverImageUrl} onChange={setCoverImageUrl} folder="blogs" />
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">Tags (comma-separated)</label>
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="AI, Architecture, Next.js" className={inputCls} />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 font-semibold mb-2">Content</label>
          <TiptapEditor content={content} onChange={setContent} />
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
      </div>
    </div>
  );
}

export function Blogs() {
  const qc = useQueryClient();
  const { data: blogs, isLoading } = useQuery({ queryKey: ['blogs'], queryFn: blogApi.list });
  const [mode, setMode] = useState<'list' | 'edit'>('list');
  const [editing, setEditing] = useState<Blog | null>(null);
  const [toDelete, setToDelete] = useState<Blog | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => blogApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['blogs'] });
      toast.success('Blog deleted');
      setToDelete(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const startEdit = async (b: Blog) => {
    // The list omits no fields here, but fetch the full doc to be safe.
    try {
      const full = await blogApi.get(b._id);
      setEditing(full);
    } catch {
      setEditing(b);
    }
    setMode('edit');
  };

  if (mode === 'edit') {
    return <BlogEditor blog={editing} onDone={() => setMode('list')} onCancel={() => setMode('list')} />;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <p className="text-xs text-zinc-500">Manage technical articles and knowledge sharing.</p>
        <button
          onClick={() => {
            setEditing(null);
            setMode('edit');
          }}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-violet-500/20"
        >
          <FileEdit className="w-4 h-4" /> Write New Post
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>
      ) : !blogs || blogs.length === 0 ? (
        <div className="cms-card p-10 rounded-2xl border border-dashed border-zinc-800 text-center text-sm text-zinc-500">
          No posts yet. Write your first article.
        </div>
      ) : (
        <div className="grid gap-4">
          {blogs.map((b) => (
            <div key={b._id} className="cms-card p-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 flex items-center justify-between hover:border-zinc-700 transition-colors">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white truncate">{b.title}</h4>
                <p className="text-xs text-zinc-500 mt-1">
                  {b.status === 'published' && b.publishedAt
                    ? `Published ${new Date(b.publishedAt).toLocaleDateString()}`
                    : `Updated ${new Date(b.updatedAt).toLocaleDateString()}`}
                  {b.tags?.length ? ` · ${b.tags.slice(0, 3).join(', ')}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    b.status === 'published' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {b.status === 'published' ? 'Published' : 'Draft'}
                </span>
                <button onClick={() => startEdit(b)} className="px-3 py-1.5 text-xs text-zinc-300 hover:text-white bg-zinc-800 rounded-lg">
                  Edit
                </button>
                <button onClick={() => setToDelete(b)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        message={`Delete the post "${toDelete?.title}"?`}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
