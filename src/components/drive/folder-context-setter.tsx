"use client";

import { useEffect } from "react";
import { useUpload } from "@/components/upload/upload-context";

export function FolderContextSetter({ folderId }: { folderId: string | null }) {
  const { setCurrentFolderId } = useUpload();

  useEffect(() => {
    setCurrentFolderId(folderId);
    return () => setCurrentFolderId(null);
  }, [folderId, setCurrentFolderId]);

  return null;
}
