import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Loader2, Star, Check, X } from 'lucide-react';
import { testimonialApi, type Testimonial, type TestimonialInput } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ImageUploadField } from '../components/ui/ImageUploadField';

const EMPTY: TestimonialInput = {
  clientName: '',
  clientRole: '',
  clientCompany: '',
  clientAvatarUrl: '',
  testimonialText: '',
  rating: 5,
  projectLink: '',
  isApproved: true,
};

export function Testimonials() {
  const qc = useQueryClient();
  const { data: items, isLoading } = useQuery({ queryKey: ['testimonials'], queryFn: testimonialApi.list });

  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState<TestimonialInput>(EMPTY);
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Testimonial | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: ['testimonials'] });

  const saveMutation = useMutation({
    mutationFn: () => (editing ? testimonialApi.update(editing._id, form) : testimonialApi.create(form)),
    onSuccess: () => {
      invalidate();
      toast.success(editing ? 'Testimonial updated' : 'Testimonial created');
      setOpen(false);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const toggleApprove = useMutation({
    mutationFn: (t: Testimonial) => testimonialApi.update(t._id, { isApproved: !t.isApproved }),
    onSuccess: invalidate,
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => testimonialApi.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success('Testimonial deleted');
      setToDelete(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setForm({
      clientName: t.clientName,
      clientRole: t.clientRole,
      clientCompany: t.clientCompany,
      clientAvatarUrl: t.clientAvatarUrl,
      testimonialText: t.testimonialText,
      rating: t.rating,
      projectLink: t.projectLink,
      isApproved: t.isApproved,
    });
    setOpen(true);
  };

  const inputCls = 'w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-violet-500';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-xs text-zinc-500">Only approved testimonials appear on the public site.</p>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-violet-500/20"
        >
          <Plus className="w-4 h-4" /> New Testimonial
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>
      ) : !items || items.length === 0 ? (
        <div className="cms-card p-10 rounded-2xl border border-dashed border-zinc-800 text-center text-sm text-zinc-500">
          No testimonials yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((t) => (
            <div key={t._id} className="cms-card p-5 rounded-2xl border border-zinc-800 bg-zinc-900/50 flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {t.clientAvatarUrl ? (
                    <img src={t.clientAvatarUrl} alt={t.clientName} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 font-bold">
                      {t.clientName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-white">{t.clientName}</p>
                    <p className="text-xs text-zinc-500">{t.clientRole} · {t.clientCompany}</p>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < t.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-700'}`} />
                  ))}
                </div>
              </div>
              <p className="text-sm text-zinc-400 leading-relaxed flex-1">"{t.testimonialText}"</p>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800">
                <button
                  onClick={() => toggleApprove.mutate(t)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                    t.isApproved ? 'bg-emerald-500/15 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {t.isApproved ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                  {t.isApproved ? 'Approved' : 'Hidden'}
                </button>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(t)} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => setToDelete(t)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Testimonial' : 'New Testimonial'}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-500 font-semibold mb-2">Client name</label>
              <input required value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 font-semibold mb-2">Role</label>
              <input required value={form.clientRole} onChange={(e) => setForm({ ...form, clientRole: e.target.value })} className={inputCls} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-500 font-semibold mb-2">Company</label>
              <input required value={form.clientCompany} onChange={(e) => setForm({ ...form, clientCompany: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 font-semibold mb-2">Rating: {form.rating}</label>
              <input type="range" min={1} max={5} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="w-full accent-violet-500 mt-3" />
            </div>
          </div>
          <ImageUploadField label="Avatar" value={form.clientAvatarUrl} onChange={(url) => setForm({ ...form, clientAvatarUrl: url })} folder="testimonials" />
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Testimonial</label>
            <textarea required rows={4} value={form.testimonialText} onChange={(e) => setForm({ ...form, testimonialText: e.target.value })} className={`${inputCls} resize-none`} />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 font-semibold mb-2">Project link (optional)</label>
            <input value={form.projectLink} onChange={(e) => setForm({ ...form, projectLink: e.target.value })} className={inputCls} placeholder="https://…" />
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={!!form.isApproved} onChange={(e) => setForm({ ...form, isApproved: e.target.checked })} className="accent-violet-500 w-4 h-4" />
            Approved (visible publicly)
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-zinc-300 hover:text-white rounded-lg">Cancel</button>
            <button type="submit" disabled={saveMutation.isPending} className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg disabled:opacity-50">
              {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {editing ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        message={`Delete the testimonial from "${toDelete?.clientName}"?`}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
