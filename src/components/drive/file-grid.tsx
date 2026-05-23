"use client";

import { useState } from "react";
import type { File } from "@/lib/db/schema";
import { 
  FileIcon, 
  ImageIcon, 
  VideoIcon, 
  FileTextIcon, 
  FileSpreadsheetIcon,
  FileCodeIcon,
  ArchiveIcon,
  MoreVertical,
  Download,
  Star,
  Share2
} from "lucide-react";
import { formatBytes, formatRelativeDate, getMimeTypeCategory } from "@/lib/utils";
import { FilePreview } from "./file-preview";
import { ShareDialog } from "./share-dialog";
import { toggleFileStar } from "@/actions/files";

export function FileGrid({ files }: { files: File[] }) {
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [shareFile, setShareFile] = useState<File | null>(null);

  const getIcon = (mimeType: string) => {
    const category = getMimeTypeCategory(mimeType);
    switch (category) {
      case "image": return <ImageIcon size={24} className="text-blue-500" />;
      case "video": return <VideoIcon size={24} className="text-purple-500" />;
      case "document": return <FileTextIcon size={24} className="text-blue-600" />;
      case "spreadsheet": return <FileSpreadsheetIcon size={24} className="text-green-500" />;
      case "code": return <FileCodeIcon size={24} className="text-orange-500" />;
      case "archive": return <ArchiveIcon size={24} className="text-red-500" />;
      default: return <FileIcon size={24} className="text-muted-foreground" />;
    }
  };

  const handleDownload = (e: React.MouseEvent, fileId: string) => {
    e.stopPropagation();
    window.open(`/api/download/${fileId}`, "_blank");
  };

  const handleStar = async (e: React.MouseEvent, file: File) => {
    e.stopPropagation();
    await toggleFileStar(file.id, !file.isStarred);
  };

  const handleShare = (e: React.MouseEvent, file: File) => {
    e.stopPropagation();
    setShareFile(file);
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
        {files.map((file) => (
          <div
            key={file.id}
            onClick={() => setPreviewFile(file)}
            className="group relative flex flex-col p-3 bg-card border border-border hover:border-border/80 hover:shadow-md rounded-xl cursor-pointer transition-all animate-in fade-in h-48"
          >
            {/* File preview area */}
            <div className="flex-1 bg-muted/30 rounded-lg flex items-center justify-center mb-3 group-hover:bg-muted/50 transition-colors overflow-hidden">
              {file.mimeType.startsWith("image/") ? (
                <img 
                  src={`/api/preview/${file.id}`} 
                  alt={file.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                getIcon(file.mimeType)
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium truncate" title={file.name}>
                  {file.name}
                </h3>
                <p className="text-xs text-muted-foreground flex gap-2">
                  <span>{formatBytes(file.size)}</span>
                  <span>•</span>
                  <span>{formatRelativeDate(file.updatedAt)}</span>
                </p>
              </div>
              
              <button 
                onClick={(e) => handleStar(e, file)}
                className={`relative z-10 shrink-0 p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 ${
                  file.isStarred 
                    ? "text-yellow-500 opacity-100" 
                    : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                }`}
                title={file.isStarred ? "Unstar" : "Star"}
              >
                <Star size={16} className={file.isStarred ? "fill-current" : ""} />
              </button>
              <button 
                onClick={(e) => handleShare(e, file)}
                className="relative z-10 shrink-0 p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-md opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                title="Share"
              >
                <Share2 size={16} />
              </button>
              <button 
                onClick={(e) => handleDownload(e, file.id)}
                className="relative z-10 shrink-0 p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-md opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
                title="Download"
              >
                <Download size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <FilePreview 
        file={previewFile} 
        open={!!previewFile} 
        onClose={() => setPreviewFile(null)} 
      />

      {shareFile && (
        <ShareDialog 
          item={{ ...shareFile, __type: "file" as const }} 
          open={!!shareFile} 
          onClose={() => setShareFile(null)} 
        />
      )}
    </>
  );
}
