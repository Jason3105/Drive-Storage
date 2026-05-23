import { getTrashedFiles } from "@/actions/files";
import { getTrashedFolders } from "@/actions/folders";
import { formatBytes, formatDate } from "@/lib/utils";
import { Trash2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { restoreFile, deleteFile } from "@/actions/files";
import { restoreFolder, deleteFolder } from "@/actions/folders";

export default async function TrashPage() {
  const [files, folders] = await Promise.all([
    getTrashedFiles(),
    getTrashedFolders(),
  ]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Trash</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Items in trash will be permanently deleted after 30 days
        </p>
      </div>

      {folders.length === 0 && files.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
            <Trash2 className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium">Trash is empty</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Deleted items will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {folders.map((folder) => (
            <div
              key={folder.id}
              className="flex items-center justify-between p-4 bg-card border border-border rounded-lg hover:bg-muted/50"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{folder.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Deleted {formatDate(folder.trashedAt!)}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <form action={async () => {
                  "use server";
                  await restoreFolder(folder.id);
                }}>
                  <Button variant="outline" size="sm" type="submit">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Restore
                  </Button>
                </form>
                <form action={async () => {
                  "use server";
                  await deleteFolder(folder.id);
                }}>
                  <Button variant="destructive" size="sm" type="submit">
                    <X className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </form>
              </div>
            </div>
          ))}

          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between p-4 bg-card border border-border rounded-lg hover:bg-muted/50"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 bg-primary/10 rounded flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatBytes(file.size)} • Deleted {formatDate(file.trashedAt!)}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <form action={async () => {
                  "use server";
                  await restoreFile(file.id);
                }}>
                  <Button variant="outline" size="sm" type="submit">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Restore
                  </Button>
                </form>
                <form action={async () => {
                  "use server";
                  await deleteFile(file.id);
                }}>
                  <Button variant="destructive" size="sm" type="submit">
                    <X className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
