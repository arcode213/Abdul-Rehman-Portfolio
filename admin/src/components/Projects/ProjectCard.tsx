import { Draggable } from '@hello-pangea/dnd';
import { GripVertical, Pencil, Trash2, Star, ExternalLink } from 'lucide-react';
import type { Project } from '../../services/api';

interface ProjectCardProps {
  project: Project;
  index: number;
  onEdit: (p: Project) => void;
  onDelete: (p: Project) => void;
}

export function ProjectCard({ project, index, onEdit, onDelete }: ProjectCardProps) {
  return (
    <Draggable draggableId={project._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`flex items-center justify-between p-4 mb-3 rounded-xl border ${
            snapshot.isDragging
              ? 'bg-zinc-800 border-violet-500 shadow-xl shadow-violet-900/20'
              : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
          } transition-colors`}
        >
          <div className="flex items-center gap-4 min-w-0">
            <div {...provided.dragHandleProps} className="text-zinc-500 hover:text-white cursor-grab active:cursor-grabbing p-1">
              <GripVertical className="w-5 h-5" />
            </div>

            <div className="w-12 h-12 rounded-lg bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0">
              {project.coverImageUrl ? (
                <img src={project.coverImageUrl} alt={project.title} className="w-full h-full object-cover" />
              ) : (
                <span className="text-zinc-600 text-[10px]">IMG</span>
              )}
            </div>

            <div className="min-w-0">
              <h4 className="text-sm font-bold text-white flex items-center gap-2 truncate">
                {project.title}
                {project.isFeatured && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-violet-500/20 text-violet-400 flex items-center gap-1">
                    <Star className="w-2.5 h-2.5 fill-violet-400" /> Featured
                  </span>
                )}
              </h4>
              <p className="text-xs text-zinc-500 truncate">{project.techStack?.slice(0, 4).join(' · ')}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg">
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            <button onClick={() => onEdit(project)} className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg">
              <Pencil className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(project)} className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </Draggable>
  );
}
