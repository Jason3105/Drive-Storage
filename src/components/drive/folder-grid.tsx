"use client";

import { useState } from "react";
import type { Folder } from "@/lib/db/schema";
import { Folder as FolderIcon, Star, Share2 } from "lucide-react";
import Link from "next/link";
import { formatRelativeDate } from "@/lib/utils";
import { ShareDialog } from "./share-dialog";
import { toggleFolderStar } from "@/actions/folders";

export function FolderGrid({ folders }: { folders: Folder[] }) {
  const [shareFolder, setShareFolder] = useState<Folder | null>(null);

  const handleStar = async (e: React.MouseEvent, folder: Folder) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleFolderStar(folder.id, !folder.isStarred);
  };

  const handleShare = (e: React.MouseEvent, folder: Folder) => {
    e.preventDefault();
    e.stopPropagation();
    setShareFolder(folder);
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
        {folders.map((folder) => (
          <div
            key={folder.id}
            className="group relative flex items-center gap-3 p-3 bg-card border border-border hover:border-border/80 hover:shadow-md rounded-xl cursor-pointer transition-all animate-in fade-in"
          >
            <Link href={`/drive/folders/${folder.id}`} className="absolute inset-0 z-0" />
            
            <div className="shrink-0 p-2 bg-primary/10 text-primary rounded-lg">
              <FolderIcon size={20} className="fill-primary/20" />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                {folder.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {formatRelativeDate(folder.updatedAt)}
              </p>
            </div>
            
            <button 
              onClick={(e) => handleStar(e, folder)}
              className={`relative z-10 shrink-0 p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 ${
                folder.isStarred 
                  ? "text-yellow-500 opacity-100" 
                  : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
              }`}
              title={folder.isStarred ? "Unstar" : "Star"}
            >
              <Star size={16} className={folder.isStarred ? "fill-current" : ""} />
            </button>
            <button 
              onClick={(e) => handleShare(e, folder)}
              className="relative z-10 shrink-0 p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-md opacity-0 group-hover:opacity-100 transition-all focus:opacity-100"
              title="Share"
            >
              <Share2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {shareFolder && (
        <ShareDialog 
          item={{ ...shareFolder, __type: "folder" as const }} 
          open={!!shareFolder} 
          onClose={() => setShareFolder(null)} 
        />
      )}
    </>
  );
}
