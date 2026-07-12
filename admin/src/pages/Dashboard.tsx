import { useQuery } from '@tanstack/react-query';
import { FolderKanban, FileEdit, MessageSquare, Sparkles, Loader2 } from 'lucide-react';
import { projectApi, blogApi, messageApi, skillApi, type Message } from '../services/api';

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="cms-card p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-zinc-500 font-semibold">{label}</p>
        <Icon className="w-4 h-4 text-violet-400" />
      </div>
      <h3 className="text-3xl font-extrabold text-white">{value}</h3>
      <p className="text-[10px] text-zinc-500 mt-2">{hint}</p>
    </div>
  );
}

export function Dashboard() {
  const projects = useQuery({ queryKey: ['projects'], queryFn: projectApi.list });
  const blogs = useQuery({ queryKey: ['blogs'], queryFn: blogApi.list });
  const messages = useQuery({ queryKey: ['messages'], queryFn: messageApi.list });
  const skills = useQuery({ queryKey: ['skills'], queryFn: skillApi.list });

  const loading = projects.isLoading || blogs.isLoading || messages.isLoading || skills.isLoading;
  const unread = messages.data?.filter((m) => !m.isRead).length ?? 0;
  const published = blogs.data?.filter((b) => b.status === 'published').length ?? 0;
  const recent: Message[] = (messages.data ?? []).slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Projects" value={projects.data?.length ?? 0} hint="Total portfolio entries" icon={FolderKanban} />
        <StatCard label="Blog Posts" value={blogs.data?.length ?? 0} hint={`${published} published`} icon={FileEdit} />
        <StatCard label="Inquiries" value={messages.data?.length ?? 0} hint={`${unread} unread`} icon={MessageSquare} />
        <StatCard label="Skills" value={skills.data?.length ?? 0} hint="Listed competencies" icon={Sparkles} />
      </div>

      <div className="cms-card p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50">
        <h3 className="text-lg font-bold text-white mb-4">Recent Inquiries</h3>
        {recent.length === 0 ? (
          <p className="text-sm text-zinc-500">No messages yet.</p>
        ) : (
          <div className="space-y-4">
            {recent.map((m) => (
              <div key={m._id} className="flex items-start gap-4">
                <div className={`w-2 h-2 rounded-full mt-2 ${m.isRead ? 'bg-zinc-600' : 'bg-emerald-500'}`} />
                <div className="flex-1">
                  <p className="text-sm text-zinc-300">
                    <span className="font-semibold text-white">{m.name}</span> — {m.subject}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {m.email}
                    {m.aiAnalysis?.sentiment ? ` · ${m.aiAnalysis.sentiment}` : ''} ·{' '}
                    {new Date(m.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
