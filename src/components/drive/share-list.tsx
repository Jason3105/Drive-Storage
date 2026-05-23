"use client";

import { useState } from "react";
import { formatDate, formatBytes } from "@/lib/utils";
import { Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteShare } from "@/actions/shares";
import type { Share, File, Folder } from "@/lib/db/schema";

type ShareWithRelations = Share & {
  file: File | null;
  folder: Folder | null;
};

export function ShareList({ shares }: { shares: ShareWithRelations[] }) {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (token: string) => {
    const shareUrl = `${window.location.origin}/s/${token}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(token);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDelete = async (shareId: string) => {
    await deleteShare(shareId);
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <table className="w-full">
        <thead className="bg-muted/50 border-b">
          <tr>
            <th className="text-left px-4 py-3 text-sm font-medium">Name</th>
            <th className="text-left px-4 py-3 text-sm font-medium">Type</th>
            <th className="text-left px-4 py-3 text-sm font-medium">Created</th>
            <th className="text-left px-4 py-3 text-sm font-medium">Expires</th>
            <th className="text-left px-4 py-3 text-sm font-medium">Downloads</th>
            <th className="text-right px-4 py-3 text-sm font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {shares.map((share) => {
            const item = share.file || share.folder;
            
            return (
              <tr key={share.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
                      {share.file ? (
                        <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{item?.name}</div>
                      {share.file && (
                        <div className="text-xs text-muted-foreground">
                          {formatBytes(share.file.size)}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">{share.file ? 'File' : 'Folder'}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {formatDate(share.createdAt)}
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">
                  {share.expiresAt ? formatDate(share.expiresAt) : 'Never'}
                </td>
                <td className="px-4 py-3 text-sm">
                  {share.downloadCount || 0}
                  {share.maxDownloads && ` / ${share.maxDownloads}`}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopy(share.token)}
                      title="Copy link"
                    >
                      {copied === share.token ? (
                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(share.id)}
                      title="Delete share"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
