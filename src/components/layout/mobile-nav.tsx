"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HardDrive, Star, Users, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUpload } from "@/components/upload/upload-context";

export function MobileNav() {
  const pathname = usePathname();
  const { openFileSelector } = useUpload();

  const links = [
    { href: "/drive", label: "Drive", icon: HardDrive },
    { href: "/drive/starred", label: "Starred", icon: Star },
    { href: "/drive/shared", label: "Shared", icon: Users },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/80 glass border-t border-border flex items-center justify-around px-2 pb-safe">
      {links.map((link) => {
        const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex flex-col items-center justify-center w-16 h-14 gap-1 rounded-xl transition-all",
              isActive ? "text-primary font-medium" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <div className={cn("p-1 rounded-full", isActive && "bg-primary/10")}>
              <Icon size={20} className={cn(isActive && "fill-primary/20")} />
            </div>
            <span className="text-[10px]">{link.label}</span>
          </Link>
        );
      })}

      <button
        onClick={openFileSelector}
        className="flex flex-col items-center justify-center w-16 h-14 gap-1 rounded-xl text-primary hover:text-primary/80 transition-all"
      >
        <div className="p-2 bg-primary text-background rounded-full shadow-md">
          <Plus size={20} />
        </div>
      </button>
    </div>
  );
}
