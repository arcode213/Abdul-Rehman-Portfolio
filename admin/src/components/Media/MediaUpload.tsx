import { useCallback, useState } from 'react';
import { UploadCloud, File as FileIcon, X, CheckCircle, Loader2 } from 'lucide-react';
import { mediaApi } from '../../services/api';
import { getApiErrorMessage } from '../../lib/apiClient';
import { toast } from '../../store/toast';

interface MediaUploadProps {
  onUploaded: (url: string, name: string) => void;
}

interface UploadState {
  name: string;
  status: 'uploading' | 'success' | 'error';
}

export function MediaUpload({ onUploaded }: MediaUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadState[]>([]);

  const uploadFile = useCallback(
    async (file: File) => {
      setUploads((prev) => [...prev, { name: file.name, status: 'uploading' }]);
      try {
        const url = await mediaApi.upload(file, 'portfolio');
        setUploads((prev) => prev.map((u) => (u.name === file.name ? { ...u, status: 'success' } : u)));
        onUploaded(url, file.name);
      } catch (err) {
        setUploads((prev) => prev.map((u) => (u.name === file.name ? { ...u, status: 'error' } : u)));
        toast.error(getApiErrorMessage(err, `Failed to upload ${file.name}`));
      }
    },
    [onUploaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files?.length) {
        Array.from(e.dataTransfer.files).forEach(uploadFile);
      }
    },
    [uploadFile]
  );

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      Array.from(e.target.files).forEach(uploadFile);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-upload')?.click()}
        className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
          isDragging ? 'border-violet-500 bg-violet-500/10' : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 hover:bg-zinc-800/50'
        }`}
      >
        <div className={`p-4 rounded-full mb-4 ${isDragging ? 'bg-violet-500/20 text-violet-400' : 'bg-zinc-800 text-zinc-400'}`}>
          <UploadCloud className="w-8 h-8" />
        </div>
        <h4 className="text-white font-bold text-lg mb-1">Upload to Cloudinary</h4>
        <p className="text-sm text-zinc-500 max-w-sm">
          Drag &amp; drop or click to browse. Files upload directly to Cloudinary via a signed request.
        </p>
        <input type="file" id="file-upload" className="hidden" multiple accept="image/*,application/pdf" onChange={handleInput} />
      </div>

      {uploads.length > 0 && (
        <div className="space-y-2">
          {uploads.map((u, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-zinc-800 bg-zinc-900/80">
              <div className="flex items-center gap-3 min-w-0">
                <FileIcon className="w-5 h-5 text-zinc-500 shrink-0" />
                <span className="text-sm text-zinc-300 truncate">{u.name}</span>
              </div>
              {u.status === 'uploading' && <Loader2 className="w-5 h-5 text-violet-400 animate-spin" />}
              {u.status === 'success' && <CheckCircle className="w-5 h-5 text-emerald-500" />}
              {u.status === 'error' && <X className="w-5 h-5 text-red-500" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
