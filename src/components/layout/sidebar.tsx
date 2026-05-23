"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Cloud, 
  HardDrive, 
  Star, 
  Users, 
  Trash2, 
  Plus,
  FolderPlus,
  Upload
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/db/schema";
import { useUpload } from "@/components/upload/upload-context";
import { StorageIndicator } from "./storage-indicator";
import { CreateFolderDialog } from "./create-folder-dialog";

export function Sidebar({ user, className }: { user: User, className?: string }) {
  const pathname = usePathname();
  const { openFileSelector } = useUpload();
  const [showNewMenu, setShowNewMenu] = useState(false);
  const [showCreateFolder, setShowCreateFolder] = useState(false);

  const links = [
    { href: "/drive", label: "My Drive", icon: HardDrive },
    { href: "/drive/starred", label: "Starred", icon: Star },
    { href: "/drive/shared", label: "My Shares", icon: Users },
    { href: "/drive/stats", label: "Storage Stats", icon: Cloud },
    { href: "/drive/trash", label: "Trash", icon: Trash2 },
  ];

  return (
    <aside className={cn("w-64 border-r border-border bg-sidebar flex-col h-full shrink-0", className)}>
      <div className="h-16 flex items-center px-6 border-b border-border/50">
        <Link href="/drive" className="flex items-center gap-3 text-primary">
          <Cloud className="w-8 h-8 fill-primary/10" strokeWidth={1.5} />
          <span className="text-xl font-semibold tracking-tight">Drive</span>
        </Link>
      </div>

      <div className="p-4">
        <div className="relative">
          <button
            onClick={() => setShowNewMenu(!showNewMenu)}
            className="w-full flex items-center justify-center gap-2 bg-foreground text-background hover:bg-foreground/90 transition-colors py-3 px-4 rounded-xl shadow-sm font-medium"
          >
            <Plus size={20} />
            <span>New</span>
          </button>
          
          {showNewMenu && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowNewMenu(false)}
              />
              <div className="absolute top-full left-0 right-0 mt-2 bg-popover border border-border rounded-lg shadow-lg z-20 overflow-hidden">
                <button
                  onClick={() => {
                    setShowCreateFolder(true);
                    setShowNewMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-left"
                >
                  <FolderPlus size={18} className="text-primary" />
                  <span className="text-sm font-medium">New Folder</span>
                </button>
                <button
                  onClick={() => {
                    openFileSelector();
                    setShowNewMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted transition-colors text-left"
                >
                  <Upload size={18} className="text-primary" />
                  <span className="text-sm font-medium">Upload Files</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <CreateFolderDialog 
        open={showCreateFolder} 
        onClose={() => setShowCreateFolder(false)} 
      />

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const isActive = link.href === "/drive" 
            ? pathname === "/drive" || pathname.startsWith("/drive/folders/")
            : pathname.startsWith(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon size={18} className={cn(isActive ? "text-primary" : "text-muted-foreground")} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <StorageIndicator />
    </aside>
  );
}
