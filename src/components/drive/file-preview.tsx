"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";
import type { File } from "@/lib/db/schema";

interface FilePreviewProps {
  file: File | null;
  open: boolean;
  onClose: () => void;
}

export function FilePreview({ file, open, onClose }: FilePreviewProps) {
  if (!file) return null;

  const previewUrl = `/api/preview/${file.id}`;
  const downloadUrl = `/api/download/${file.id}`;

  const renderPreview = () => {
    if (file.mimeType.startsWith("image/")) {
      return (
        <img
          src={previewUrl}
          alt={file.name}
          className="max-w-full max-h-[70vh] object-contain mx-auto"
        />
      );
    }

    if (file.mimeType.startsWith("video/")) {
      return (
        <video
          src={previewUrl}
          controls
          className="max-w-full max-h-[70vh] mx-auto"
        >
          Your browser does not support the video tag.
        </video>
      );
    }

    if (file.mimeType.startsWith("audio/")) {
      return (
        <div className="flex items-center justify-center p-8">
          <audio src={previewUrl} controls className="w-full max-w-md">
            Your browser does not support the audio tag.
          </audio>
        </div>
      );
    }

    if (file.mimeType === "application/pdf") {
      return (
        <iframe
          src={previewUrl}
          className="w-full h-[70vh] border-0"
          title={file.name}
        />
      );
    }

    if (file.mimeType.startsWith("text/") || file.mimeType === "application/json") {
      return (
        <iframe
          src={previewUrl}
          className="w-full h-[70vh] border-0 bg-white dark:bg-gray-900"
          title={file.name}
        />
      );
    }

    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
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
              d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="text-sm text-muted-foreground">
          Preview not available for this file type
        </p>
        <Button asChild className="mt-4">
          <a href={downloadUrl} download>
            <Download className="w-4 h-4 mr-2" />
            Download to view
          </a>
        </Button>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-5xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <DialogTitle className="truncate">{file.name}</DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {formatBytes(file.size)} • {file.mimeType}
              </p>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <Button variant="outline" size="sm" asChild>
                <a href={downloadUrl} download>
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </a>
              </Button>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>
        <div className="mt-4" aria-label="File preview">{renderPreview()}</div>
      </DialogContent>
    </Dialog>
  );
}
