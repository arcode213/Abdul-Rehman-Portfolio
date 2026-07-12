import { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Loader2, GripVertical } from 'lucide-react';
import { experienceApi, type Experience, type ExperienceInput } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const inputCls = 'w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-violet-500';
const EMPTY: ExperienceInput = { role: '', company: '', duration: '', description: '', tags: [] };

export function ExperiencePage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['experiences'], queryFn: experienceApi.list });

  const [items, setItems] = useState<Experience[]>([]);
  const [editing, setEditing] = useState<Experience | null>(null);
  const [form, setForm] = useState<ExperienceInput>(EMPTY);
  const [tagsText, setTagsText] = useState('');
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Experience | null>(null);

  useEffect(() => {
    if (data) setItems(data);
  }, [data]);

  const invalidate = () => qc.invalidateQueries({ queryKey: ['experiences'] });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload: ExperienceInput = {
        ...form,
        tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
      };
      return editing ? experienceApi.update(editing._id, payload) : experienceApi.create(payload);
    },
    onSuccess: () => {
      invalidate();
      toast.success(editing ? 'Experience updated' : 'Experience created');
      setOpen(false);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => experienceApi.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success('Experience deleted');
      setToDelete(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const reorderMutation = useMutation({
    mutationFn: (orders: { id: string; orderIndex: number }[]) => experienceApi.reorder(orders),
    onSuccess: () => {
      invalidate();
      toast.success('Order saved');
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to save order'));
      if (data) setItems(data);
    },
  });

  const onDragEnd = (result: DropResult) => {
    if (!result.destination || result.source.index === result.destination.index) return;
    const next = Array.from(items);
    const [moved] = next.splice(result.source.index, 1);
    next.splice(result.destination.index, 0, moved);
    setItems(next);
    reorderMutation.mutate(next.map((e, i) => ({ id: e._id, orderIndex: i })));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setTagsText('');
    setOpen(true);
  };

  const openEdit = (e: Experience) => {
    setEditing(e);
    setForm({ role: e.role, company: e.company, duration: e.duration, description: e.description, tags: e.tags });
    setTagsText((e.tags || []).join(', '));
    setOpen(true);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-white">Experience Timeline</h3>
          <p className="text-xs text-zinc-500">Drag to sort how roles appear on the public timeline.</p>
        </div>
        <div className="flex items-center gap-4">
          {reorderMutation.isPending && <span className="text-xs text-violet-400 animate-pulse">Saving order…</span>}
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-violet-500/20"
          >
            <Plus className="w-4 h-4" /> New Role
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="cms-card p-10 rounded-2xl border border-dashed border-zinc-800 text-center text-sm text-zinc-500">
          No experience entries yet. Add your first role.
        </div>
      ) : (
        <div className="cms-card p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="experience-list">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-1">
                  {items.map((exp, index) => (
                    <Draggable key={exp._id} draggableId={exp._id} index={index}>
                      {(dp, snapshot) => (
                        <div
                          ref={dp.innerRef}
                          {...dp.draggableProps}
                          className={`flex items-center justify-between p-4 mb-3 rounded-xl border ${
                            snapshot.isDragging
                              ? 'bg-zinc-800 border-violet-500 shadow-xl shadow-violet-900/20'
                              : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                          } transition-colors`}
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div {...dp.dragHandleProps} className="text-zinc-500 hover:text-white cursor-grab active:cursor-grabbing p-1">
                              <GripVertical className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-white truncate">
                                {exp.role} <span className="text-zinc-500 font-normal">· {exp.company}</span>
                              </h4>
                              <p className="text-xs text-zinc-500 truncate">
                                {exp.duration}
                                {exp.tags?.length ? ` · ${exp.tags.slice(0, 4).join(', ')}` : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => openEdit(exp)} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button onClick={() => setToDelete(exp)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Experience' : 'New Experience'} maxWidth="max-w-lg">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-500 font-semibold mb-2">Role</label>
              <input required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputCls} placeholder="Senior AI Engineer" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 font-semibold mb-2">Company</label>
              <input required value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={inputCls} placeholder="Acme Corp" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Duration</label>
            <input required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className={inputCls} placeholder="2023 — Present" />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Description</label>
            <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${inputCls} resize-none`} />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Tags (comma-separated)</label>
            <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} className={inputCls} placeholder="Python, LangChain, AWS" />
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
        message={`Delete the role "${toDelete?.role}" at ${toDelete?.company}? This cannot be undone.`}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
