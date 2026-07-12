import { useEffect, useState } from 'react';
import { DragDropContext, Droppable, DropResult } from '@hello-pangea/dnd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Loader2 } from 'lucide-react';
import { projectApi, type Project } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { ProjectCard } from '../components/Projects/ProjectCard';
import { ProjectForm } from '../components/Projects/ProjectForm';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function Projects() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['projects'], queryFn: projectApi.list });

  const [items, setItems] = useState<Project[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [toDelete, setToDelete] = useState<Project | null>(null);

  useEffect(() => {
    if (data) setItems(data);
  }, [data]);

  const reorderMutation = useMutation({
    mutationFn: (orders: { id: string; orderIndex: number }[]) => projectApi.reorder(orders),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Order saved');
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to save order'));
      if (data) setItems(data); // revert optimistic update
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
      setToDelete(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const onDragEnd = (result: DropResult) => {
    if (!result.destination || result.source.index === result.destination.index) return;
    const next = Array.from(items);
    const [moved] = next.splice(result.source.index, 1);
    next.splice(result.destination.index, 0, moved);
    setItems(next); // optimistic
    reorderMutation.mutate(next.map((p, i) => ({ id: p._id, orderIndex: i })));
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (p: Project) => {
    setEditing(p);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-white">Project Reordering Canvas</h3>
          <p className="text-xs text-zinc-500">Drag to sort how projects appear on the public portfolio.</p>
        </div>
        <div className="flex items-center gap-4">
          {reorderMutation.isPending && <span className="text-xs text-violet-400 animate-pulse">Saving order…</span>}
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-violet-500/20"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="cms-card p-10 rounded-2xl border border-dashed border-zinc-800 text-center text-sm text-zinc-500">
          No projects yet. Create your first one.
        </div>
      ) : (
        <div className="cms-card p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="projects-list">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-1">
                  {items.map((p, index) => (
                    <ProjectCard key={p._id} project={p} index={index} onEdit={openEdit} onDelete={setToDelete} />
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Project' : 'New Project'} maxWidth="max-w-3xl">
        <ProjectForm project={editing} onSaved={() => setFormOpen(false)} onCancel={() => setFormOpen(false)} />
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        message={`Delete the project "${toDelete?.title}"? This cannot be undone.`}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
