"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Check, Link2 } from "lucide-react";
import { createShare } from "@/actions/shares";
import type { File, Folder } from "@/lib/db/schema";

interface ShareDialogProps {
  item: (File | Folder) & { __type?: "file" | "folder" };
  open: boolean;
  onClose: () => void;
}

export function ShareDialog({ item, open, onClose }: ShareDialogProps) {
  const [expiry, setExpiry] = useState("never");
  const [password, setPassword] = useState("");
  const [maxDownloads, setMaxDownloads] = useState("");
  const [shareLink, setShareLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCreateShare = async () => {
    setLoading(true);
    try {
      const isFile = "mimeType" in item || item.__type === "file";
      const share = await createShare({
        fileId: isFile ? item.id : undefined,
        folderId: !isFile ? item.id : undefined,
        expiresIn: expiry,
        password: password || undefined,
        maxDownloads: maxDownloads ? parseInt(maxDownloads) : undefined,
      });

      const url = `${window.location.origin}/s/${share.token}`;
      setShareLink(url);
    } catch (error) {
      console.error("Failed to create share:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClose = () => {
    setShareLink("");
    setPassword("");
    setMaxDownloads("");
    setExpiry("never");
    setCopied(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share "{item.name}"</DialogTitle>
        </DialogHeader>
        <div aria-label="Share settings">
        {!shareLink ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="expiry">Link expires</Label>
              <Select value={expiry} onValueChange={setExpiry}>
                <SelectTrigger id="expiry">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1h">1 hour</SelectItem>
                  <SelectItem value="24h">24 hours</SelectItem>
                  <SelectItem value="7d">7 days</SelectItem>
                  <SelectItem value="30d">30 days</SelectItem>
                  <SelectItem value="never">Never</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password (optional)</Label>
              <Input
                id="password"
                type="password"
                placeholder="Leave empty for no password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxDownloads">Max downloads (optional)</Label>
              <Input
                id="maxDownloads"
                type="number"
                placeholder="Unlimited"
                value={maxDownloads}
                onChange={(e) => setMaxDownloads(e.target.value)}
                min="1"
              />
            </div>

            <Button
              onClick={handleCreateShare}
              disabled={loading}
              className="w-full"
            >
              <Link2 className="w-4 h-4 mr-2" />
              {loading ? "Creating..." : "Create share link"}
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Share link</Label>
              <div className="flex gap-2">
                <Input value={shareLink} readOnly className="flex-1" />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expires:</span>
                <span className="font-medium">
                  {expiry === "never" ? "Never" : expiry}
                </span>
              </div>
              {password && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Password:</span>
                  <span className="font-medium">Protected</span>
                </div>
              )}
              {maxDownloads && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Max downloads:</span>
                  <span className="font-medium">{maxDownloads}</span>
                </div>
              )}
            </div>

            <Button onClick={handleClose} variant="outline" className="w-full">
              Done
            </Button>
          </div>
        )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
