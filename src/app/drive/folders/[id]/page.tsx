import { getFiles } from "@/actions/files";
import { getFolders, getFolderBreadcrumbs } from "@/actions/folders";
import { FileGrid } from "@/components/drive/file-grid";
import { FolderGrid } from "@/components/drive/folder-grid";
import { FolderContextSetter } from "@/components/drive/folder-context-setter";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function FolderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const [folders, files, breadcrumbs] = await Promise.all([
    getFolders(id),
    getFiles(id),
    getFolderBreadcrumbs(id),
  ]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <FolderContextSetter folderId={id} />
      <div className="flex items-center gap-2 mb-8 text-sm">
        <Link href="/drive" className="text-muted-foreground hover:text-foreground">
          My Drive
        </Link>
        {breadcrumbs.map((crumb) => (
          <div key={crumb.id} className="flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            <Link
              href={`/drive/folders/${crumb.id}`}
              className="text-muted-foreground hover:text-foreground"
            >
              {crumb.name}
            </Link>
          </div>
        ))}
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
            <svg
              className="w-10 h-10 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium">This folder is empty</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            Use the "New" button to create a folder or upload files
          </p>
        </div>
      )}
    </div>
  );
}
