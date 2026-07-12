import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Loader2, Tag } from 'lucide-react';
import { categoryApi, type Category } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const inputCls = 'w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500';

export function Categories() {
  const qc = useQueryClient();
  const { data: categories, isLoading } = useQuery({ queryKey: ['categories'], queryFn: categoryApi.list });

  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['categories'] });
    // Renamed/removed categories affect how projects filter on the public site.
    qc.invalidateQueries({ queryKey: ['projects'] });
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editing
        ? categoryApi.update(editing._id, { name, description })
        : categoryApi.create({ name, description }),
    onSuccess: () => {
      invalidate();
      toast.success(editing ? 'Category updated' : 'Category created');
      setOpen(false);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoryApi.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success('Category deleted');
      setToDelete(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description || '');
    setOpen(true);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex justify-between items-center">
        <p className="text-xs text-zinc-500">Categories power the filter chips on the public projects page.</p>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-violet-500/20"
        >
          <Plus className="w-4 h-4" /> New Category
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>
      ) : !categories || categories.length === 0 ? (
        <div className="cms-card p-10 rounded-2xl border border-dashed border-zinc-800 text-center text-sm text-zinc-500">
          No categories yet. Add your first one.
        </div>
      ) : (
        <div className="cms-card rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-900/80 text-zinc-500 text-xs uppercase">
              <tr>
                <th className="text-left p-4 font-semibold">Name</th>
                <th className="text-left p-4 font-semibold">Slug</th>
                <th className="text-left p-4 font-semibold">Description</th>
                <th className="text-right p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c._id} className="border-t border-zinc-800 hover:bg-zinc-800/30">
                  <td className="p-4 text-white font-medium flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-violet-400" />
                    {c.name}
                  </td>
                  <td className="p-4 text-zinc-500 font-mono text-xs">{c.slug}</td>
                  <td className="p-4 text-zinc-400 truncate max-w-[200px]">{c.description || '—'}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(c)} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setToDelete(c)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Category' : 'New Category'} maxWidth="max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) {
              toast.error('A category name is required');
              return;
            }
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="e.g. AI / ML" />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Description (optional)</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputCls} resize-none`} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-zinc-300 hover:text-white rounded-lg">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg disabled:opacity-50"
            >
              {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {editing ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        message={`Delete the category "${toDelete?.name}"? Projects will keep their other categories.`}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
