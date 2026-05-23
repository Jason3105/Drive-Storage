import { getStarredFiles } from "@/actions/files";
import { getStarredFolders } from "@/actions/folders";
import { FileGrid } from "@/components/drive/file-grid";
import { FolderGrid } from "@/components/drive/folder-grid";
import { Star } from "lucide-react";

export default async function StarredPage() {
  const [files, folders] = await Promise.all([
    getStarredFiles(),
    getStarredFolders(),
  ]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Starred</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Your starred files and folders
          </p>
        </div>
      </div>

      {folders.length > 0 && (
        <div className="mb-8 relative z-0">
          <h2 className="text-sm font-medium text-muted-foreground mb-4">Folders</h2>
          <FolderGrid folders={folders} />
        </div>
      )}

      {files.length > 0 && (
        <div className="relative z-0">
          <h2 className="text-sm font-medium text-muted-foreground mb-4">Files</h2>
          <FileGrid files={files} />
        </div>
      )}

      {folders.length === 0 && files.length === 0 && (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
            <Star className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium">No starred items</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            Star files and folders to see them here
          </p>
        </div>
      )}
    </div>
  );
}
