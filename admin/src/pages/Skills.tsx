import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Loader2, Star } from 'lucide-react';
import { skillApi, type Skill, type SkillInput } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const EMPTY: SkillInput = { name: '', proficiency: 80, category: '', iconName: 'code', isFeatured: false };

export function Skills() {
  const qc = useQueryClient();
  const { data: skills, isLoading } = useQuery({ queryKey: ['skills'], queryFn: skillApi.list });

  const [editing, setEditing] = useState<Skill | null>(null);
  const [form, setForm] = useState<SkillInput>(EMPTY);
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Skill | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: ['skills'] });

  const saveMutation = useMutation({
    mutationFn: () => (editing ? skillApi.update(editing._id, form) : skillApi.create(form)),
    onSuccess: () => {
      invalidate();
      toast.success(editing ? 'Skill updated' : 'Skill created');
      setOpen(false);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => skillApi.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success('Skill deleted');
      setToDelete(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (s: Skill) => {
    setEditing(s);
    setForm({ name: s.name, proficiency: s.proficiency, category: s.category, iconName: s.iconName, isFeatured: s.isFeatured });
    setOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-xs text-zinc-500">Skills are grouped by category on the public site.</p>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg transition-colors shadow-lg shadow-violet-500/20"
        >
          <Plus className="w-4 h-4" /> New Skill
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>
      ) : !skills || skills.length === 0 ? (
        <div className="cms-card p-10 rounded-2xl border border-dashed border-zinc-800 text-center text-sm text-zinc-500">
          No skills yet. Add your first one.
        </div>
      ) : (
        <div className="cms-card rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-900/80 text-zinc-500 text-xs uppercase">
              <tr>
                <th className="text-left p-4 font-semibold">Name</th>
                <th className="text-left p-4 font-semibold">Category</th>
                <th className="text-left p-4 font-semibold">Proficiency</th>
                <th className="text-right p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((s) => (
                <tr key={s._id} className="border-t border-zinc-800 hover:bg-zinc-800/30">
                  <td className="p-4 text-white font-medium flex items-center gap-2">
                    {s.isFeatured && <Star className="w-3.5 h-3.5 fill-violet-400 text-violet-400" />}
                    {s.name}
                  </td>
                  <td className="p-4 text-zinc-400">{s.category}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-violet-500" style={{ width: `${s.proficiency}%` }} />
                      </div>
                      <span className="text-xs text-zinc-500">{s.proficiency}%</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(s)} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setToDelete(s)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg">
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

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Skill' : 'New Skill'} maxWidth="max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-violet-500"
              placeholder="e.g. Node.js"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-500 font-semibold mb-2">Category</label>
              <input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-violet-500"
                placeholder="e.g. Backend"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 font-semibold mb-2">Icon name</label>
              <input
                value={form.iconName}
                onChange={(e) => setForm({ ...form, iconName: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-violet-500"
                placeholder="code"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Proficiency: {form.proficiency}%</label>
            <input
              type="range"
              min={0}
              max={100}
              value={form.proficiency}
              onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={!!form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="accent-violet-500 w-4 h-4"
            />
            Featured skill
          </label>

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
        message={`Delete the skill "${toDelete?.name}"? This cannot be undone.`}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
