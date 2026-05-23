import { getShareByToken } from "@/actions/shares";
import { notFound } from "next/navigation";
import { formatBytes, formatDate } from "@/lib/utils";
import { Download, FileIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function ShareViewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const share = await getShareByToken(token);

  if (!share) {
    notFound();
  }

  // Check if expired
  if (share.expiresAt && new Date(share.expiresAt) < new Date()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Link Expired</h1>
          <p className="text-muted-foreground">This share link has expired</p>
        </div>
      </div>
    );
  }

  // Check download limit
  if (share.maxDownloads && share.downloadCount >= share.maxDownloads) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Download Limit Reached</h1>
          <p className="text-muted-foreground">This file has reached its download limit</p>
        </div>
      </div>
    );
  }

  const file = share.file;

  if (!file) {
    notFound();
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <div className="max-w-md w-full bg-card border border-border rounded-lg p-8 shadow-lg">
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <FileIcon className="w-10 h-10 text-primary" />
          </div>

          <h1 className="text-2xl font-bold mb-2">{file.name}</h1>
          
          <div className="flex gap-4 text-sm text-muted-foreground mb-6">
            <span>{formatBytes(file.size)}</span>
            <span>•</span>
            <span>{formatDate(file.createdAt)}</span>
          </div>

          <Button asChild className="w-full" size="lg">
            <a href={`/api/share/download/${share.token}`}>
              <Download className="w-4 h-4 mr-2" />
              Download File
            </a>
          </Button>

          {share.expiresAt && (
            <p className="text-xs text-muted-foreground mt-4">
              Expires on {formatDate(share.expiresAt)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
