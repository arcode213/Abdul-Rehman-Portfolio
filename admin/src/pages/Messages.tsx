import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Trash2, Mail, MailOpen, ChevronDown } from 'lucide-react';
import { messageApi, type Message } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

const SENTIMENT_COLORS: Record<string, string> = {
  'Job Offer': 'bg-emerald-500/15 text-emerald-400',
  'Urgent Lead': 'bg-red-500/15 text-red-400',
  'Collaboration Proposal': 'bg-violet-500/15 text-violet-400',
  'General Inquiry': 'bg-zinc-500/15 text-zinc-400',
  Spam: 'bg-amber-500/15 text-amber-400',
};

export function Messages() {
  const qc = useQueryClient();
  const { data: messages, isLoading } = useQuery({ queryKey: ['messages'], queryFn: messageApi.list });
  const [expanded, setExpanded] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Message | null>(null);

  const invalidate = () => qc.invalidateQueries({ queryKey: ['messages'] });

  const readMutation = useMutation({
    mutationFn: ({ id, isRead }: { id: string; isRead: boolean }) => messageApi.markRead(id, isRead),
    onSuccess: invalidate,
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => messageApi.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success('Message deleted');
      setToDelete(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const toggleExpand = (m: Message) => {
    const next = expanded === m._id ? null : m._id;
    setExpanded(next);
    if (next && !m.isRead) readMutation.mutate({ id: m._id, isRead: true });
  };

  if (isLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>;
  }

  if (!messages || messages.length === 0) {
    return (
      <div className="cms-card p-10 rounded-2xl border border-dashed border-zinc-800 text-center text-sm text-zinc-500">
        No inquiries yet. Messages from the contact form will appear here.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <div
          key={m._id}
          className={`cms-card rounded-2xl border bg-zinc-900/50 overflow-hidden transition-colors ${
            m.isRead ? 'border-zinc-800' : 'border-violet-600/40'
          }`}
        >
          <div className="flex items-center gap-4 p-4 cursor-pointer" onClick={() => toggleExpand(m)}>
            <div className={m.isRead ? 'text-zinc-600' : 'text-violet-400'}>
              {m.isRead ? <MailOpen className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-white truncate">{m.name}</p>
                {m.aiAnalysis?.sentiment && (
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${SENTIMENT_COLORS[m.aiAnalysis.sentiment] || 'bg-zinc-500/15 text-zinc-400'}`}>
                    {m.aiAnalysis.sentiment}
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500 truncate">{m.subject}</p>
            </div>
            <span className="text-[11px] text-zinc-600 hidden sm:block">{new Date(m.createdAt).toLocaleDateString()}</span>
            <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform ${expanded === m._id ? 'rotate-180' : ''}`} />
          </div>

          {expanded === m._id && (
            <div className="px-4 pb-4 pt-1 border-t border-zinc-800 space-y-3">
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-zinc-500">
                <span>From: <a href={`mailto:${m.email}`} className="text-violet-400">{m.email}</a></span>
                <span>{new Date(m.createdAt).toLocaleString()}</span>
              </div>
              {m.aiAnalysis?.summary && (
                <p className="text-xs text-zinc-400 italic">AI summary: {m.aiAnalysis.summary}</p>
              )}
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap bg-zinc-950/60 p-4 rounded-xl border border-zinc-800">
                {m.messageText}
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => readMutation.mutate({ id: m._id, isRead: !m.isRead })}
                  className="px-3 py-1.5 text-xs text-zinc-300 hover:text-white bg-zinc-800 rounded-lg"
                >
                  Mark as {m.isRead ? 'unread' : 'read'}
                </button>
                <button
                  onClick={() => setToDelete(m)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          )}
        </div>
      ))}

      <ConfirmDialog
        open={!!toDelete}
        message={`Delete the message from "${toDelete?.name}"?`}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
