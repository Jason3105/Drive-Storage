"use client";

import React, { createContext, useContext, useRef, useState, useCallback } from "react";
import { toast } from "sonner";
import { createFile } from "@/actions/files";

interface UploadFile {
  id: string;
  file: File;
  progress: number;
  status: "pending" | "uploading" | "success" | "error";
  error?: string;
}

interface UploadContextType {
  uploads: UploadFile[];
  isUploading: boolean;
  currentFolderId: string | null;
  setCurrentFolderId: (id: string | null) => void;
  openFileSelector: () => void;
  uploadFiles: (files: File[], targetFolderId?: string | null) => void;
  clearCompleted: () => void;
}

const UploadContext = createContext<UploadContextType | null>(null);

export function UploadProvider({ children }: { children: React.ReactNode }) {
  const [uploads, setUploads] = useState<UploadFile[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const openFileSelector = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const uploadFile = async (upload: UploadFile, targetFolderId?: string | null) => {
    try {
      setUploads((prev) =>
        prev.map((u) => (u.id === upload.id ? { ...u, status: "uploading", progress: 10 } : u))
      );

      // 1. Get presigned URL
      const res = await fetch("/api/upload/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: upload.file.name,
          mimeType: upload.file.type || "application/octet-stream",
          fileSize: upload.file.size,
        }),
      });

      if (!res.ok) throw new Error("Failed to get upload URL");
      const { uploadUrl, r2Key } = await res.json();

      setUploads((prev) =>
        prev.map((u) => (u.id === upload.id ? { ...u, progress: 30 } : u))
      );

      // 2. Upload to R2 directly (using XMLHttpRequest for actual progress tracking, 
      // but fetch is simpler for this example. We'll simulate progress with fetch).
      const r2Res = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": upload.file.type || "application/octet-stream",
        },
        body: upload.file,
      });

      if (!r2Res.ok) throw new Error("Failed to upload to storage");

      setUploads((prev) =>
        prev.map((u) => (u.id === upload.id ? { ...u, progress: 90 } : u))
      );

      // 3. Create database record
      await createFile({
        name: upload.file.name,
        size: upload.file.size,
        mimeType: upload.file.type || "application/octet-stream",
        r2Key,
        folderId: targetFolderId,
      });

      setUploads((prev) =>
        prev.map((u) => (u.id === upload.id ? { ...u, status: "success", progress: 100 } : u))
      );
      toast.success(`Uploaded ${upload.file.name}`);
    } catch (error: any) {
      console.error(error);
      setUploads((prev) =>
        prev.map((u) => (u.id === upload.id ? { ...u, status: "error", error: error.message } : u))
      );
      toast.error(`Failed to upload ${upload.file.name}`);
    }
  };

  const uploadFiles = useCallback(
    (files: File[], targetFolderId?: string | null) => {
      const newUploads = files.map((file) => ({
        id: Math.random().toString(36).substring(7),
        file,
        progress: 0,
        status: "pending" as const,
      }));
      setUploads((prev) => [...prev, ...newUploads]);
      newUploads.forEach((u) => uploadFile(u, targetFolderId));
    },
    []
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFiles(Array.from(e.target.files), currentFolderId);
    }
    // Reset input
    if (inputRef.current) inputRef.current.value = "";
  };

  const clearCompleted = () => {
    setUploads((prev) => prev.filter((u) => u.status === "uploading" || u.status === "pending"));
  };

  const isUploading = uploads.some((u) => u.status === "uploading" || u.status === "pending");

  return (
    <UploadContext.Provider
      value={{ uploads, isUploading, currentFolderId, setCurrentFolderId, openFileSelector, uploadFiles, clearCompleted }}
    >
      {children}
      <input
        type="file"
        ref={inputRef}
        onChange={handleInputChange}
        className="hidden"
        multiple
      />
      {uploads.length > 0 && (
        <div className="fixed bottom-6 right-6 w-80 bg-popover border border-border shadow-2xl rounded-xl overflow-hidden z-50 animate-in slide-up">
          <div className="bg-muted px-4 py-3 flex items-center justify-between border-b border-border">
            <h3 className="text-sm font-semibold">
              {isUploading ? "Uploading files..." : "Uploads complete"}
            </h3>
            <button onClick={clearCompleted} className="text-xs text-muted-foreground hover:text-foreground">
              Clear
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto p-2">
            {uploads.map((upload) => (
              <div key={upload.id} className="p-2 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm truncate text-foreground">{upload.file.name}</p>
                    {upload.status === "success" && <span className="text-xs text-green-500 font-medium">Done</span>}
                    {upload.status === "error" && <span className="text-xs text-red-500 font-medium">Error</span>}
                  </div>
                  {upload.status === "uploading" && (
                    <div className="w-full bg-border h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-primary h-full transition-all duration-300"
                        style={{ width: `${upload.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </UploadContext.Provider>
  );
}

export function useUpload() {
  const context = useContext(UploadContext);
  if (!context) throw new Error("useUpload must be used within UploadProvider");
  return context;
}
