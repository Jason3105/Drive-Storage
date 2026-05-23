import { getStorageStats } from "@/actions/storage";
import { formatBytes, formatDate } from "@/lib/utils";
import { HardDrive, FileText, Folder, Clock } from "lucide-react";

export default async function StatsPage() {
  const stats = await getStorageStats();
  const freeUsagePercent = (Math.min(stats.totalUsed, stats.freeStorage) / stats.freeStorage) * 100;
  const extraUsagePercent = stats.extraUsed > 0 ? 100 : 0;

  const typeLabels: Record<string, string> = {
    image: "Images",
    video: "Videos",
    audio: "Audio",
    document: "Documents",
    spreadsheet: "Spreadsheets",
    code: "Code",
    archive: "Archives",
    pdf: "PDFs",
    file: "Other Files",
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Storage Statistics</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Detailed overview of your storage usage and file statistics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Storage Usage */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <HardDrive className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Storage Usage</h2>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Free Storage</span>
                <span className="text-sm text-muted-foreground">
                  {formatBytes(Math.min(stats.totalUsed, stats.freeStorage))} / {formatBytes(stats.freeStorage)}
                </span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full transition-all"
                  style={{ width: `${freeUsagePercent}%` }}
                />
              </div>
            </div>

            {stats.extraUsed > 0 && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Extra Storage</span>
                  <span className="text-sm text-muted-foreground">
                    {formatBytes(stats.extraUsed)}
                  </span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-500 rounded-full transition-all"
                    style={{ width: "100%" }}
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-border/50 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Used</span>
                <span className="text-sm font-medium">{formatBytes(stats.totalUsed)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Files</span>
                <span className="text-sm font-medium">{stats.fileCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Folders</span>
                <span className="text-sm font-medium">{stats.folderCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Operations</span>
                <span className="text-sm font-medium">{stats.operations.estimated}</span>
              </div>
            </div>
          </div>
        </div>

        {/* File Types Breakdown */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">File Types</h2>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {Object.entries(stats.filesByType)
              .sort((a, b) => b[1].size - a[1].size)
              .map(([type, data]) => (
                <div key={type} className="flex items-center justify-between p-2 rounded hover:bg-muted/50">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{typeLabels[type] || type}</p>
                    <p className="text-xs text-muted-foreground">
                      {data.count} file{data.count !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <p className="text-sm font-medium ml-4 shrink-0">{formatBytes(data.size)}</p>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Recent Files */}
      {stats.recentFiles.length > 0 && (
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Recent Files</h2>
          </div>

          <div className="space-y-2">
            {stats.recentFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(file.createdAt)}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground ml-4 shrink-0">
                  {formatBytes(file.size)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
