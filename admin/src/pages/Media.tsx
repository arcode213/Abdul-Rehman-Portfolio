import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MediaUpload } from '../components/Media/MediaUpload';
import { Copy, ExternalLink, ImageOff, Info, Trash2, Loader2 } from 'lucide-react';
import { mediaApi, type MediaAsset } from '../services/api';
import { getApiErrorMessage } from '../lib/apiClient';
import { toast } from '../store/toast';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function Media() {
  const qc = useQueryClient();
  const { data: assets, isLoading } = useQuery({ queryKey: ['media'], queryFn: mediaApi.list });
  const [toDelete, setToDelete] = useState<MediaAsset | null>(null);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => mediaApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['media'] });
      toast.success('Asset deleted');
      setToDelete(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err)),
  });

  const handleUploaded = () => {
    // Uploads persist server-side; refresh the library to show the new asset.
    qc.invalidateQueries({ queryKey: ['media'] });
  };

  const copy = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard');
  };

  const isImage = (a: MediaAsset) =>
    a.resourceType === 'image' || /\.(png|jpe?g|gif|webp|avif|svg)(\?|$)/i.test(a.url) || a.url.includes('/image/');

  const prettyBytes = (bytes: number) => {
    if (!bytes) return '';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let val = bytes;
    while (val >= 1024 && i < units.length - 1) {
      val /= 1024;
      i++;
    }
    return `${val.toFixed(val >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
  };

  return (
    <div className="space-y-8">
      <MediaUpload onUploaded={handleUploaded} />

      <div className="flex items-start gap-2 text-xs text-zinc-500 bg-zinc-900/40 border border-zinc-800 rounded-xl p-3">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          Uploads go straight to Cloudinary and are catalogued in a persistent library — they stay here across sessions. Copy a URL
          to reuse it in a project, blog, or settings field, or delete an asset to remove it from Cloudinary.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 text-violet-500 animate-spin" /></div>
      ) : !assets || assets.length === 0 ? (
        <div className="cms-card p-10 rounded-2xl border border-dashed border-zinc-800 text-center text-sm text-zinc-500">
          No media yet. Upload your first asset above.
        </div>
      ) : (
        <div>
          <h3 className="text-lg font-bold text-white mb-4">Library ({assets.length})</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {assets.map((a) => (
              <div key={a._id} className="group cms-card rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
                <div className="aspect-video bg-zinc-800 relative flex items-center justify-center">
                  {isImage(a) ? (
                    <img src={a.url} alt={a.filename} className="w-full h-full object-cover" />
                  ) : (
                    <ImageOff className="w-6 h-6 text-zinc-600" />
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button onClick={() => copy(a.url)} className="p-2 bg-zinc-800 hover:bg-violet-600 text-white rounded-lg" title="Copy URL">
                      <Copy className="w-4 h-4" />
                    </button>
                    <a href={a.url} target="_blank" rel="noreferrer" className="p-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg" title="Open">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <button onClick={() => setToDelete(a)} className="p-2 bg-zinc-800 hover:bg-red-600 text-white rounded-lg" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-xs font-semibold text-zinc-300 truncate" title={a.filename}>{a.filename || a.publicId}</p>
                  <p className="text-[10px] text-zinc-600 mt-0.5">
                    {[a.format?.toUpperCase(), prettyBytes(a.bytes)].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        message={`Delete "${toDelete?.filename || toDelete?.publicId}" from Cloudinary and the library? This cannot be undone.`}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
