"use client";

import { useState } from "react";
import { Search, Settings, HelpCircle, User as UserIcon } from "lucide-react";
import type { User } from "@/lib/db/schema";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function Header({ user }: { user: User }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [search, setSearch] = useState("");

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <header className="h-16 border-b border-border bg-background/80 glass flex items-center justify-between px-6 shrink-0 z-10 sticky top-0">
      <div className="flex-1 flex items-center max-w-2xl">
        <div className="relative w-full group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
            <Search size={18} />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search in Drive..."
            className="w-full bg-muted/50 border border-transparent focus:bg-background focus:border-border focus:ring-2 focus:ring-primary/20 rounded-full py-2.5 pl-10 pr-4 text-sm outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 ml-4">
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="hidden sm:flex p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button className="hidden sm:flex p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors">
          <HelpCircle size={20} />
        </button>
        <button className="hidden sm:flex p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors">
          <Settings size={20} />
        </button>
        
        <div className="hidden sm:block h-8 w-px bg-border mx-2" />

        <div className="relative group">
          <button className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden focus:outline-none">
            {user.photoUrl ? (
              <img src={user.photoUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <UserIcon size={16} />
            )}
          </button>
          
          <div className="absolute right-0 top-full mt-2 w-56 bg-popover border border-border rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all origin-top-right z-50">
            <div className="p-3 border-b border-border">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <div className="p-1">
              <button 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="sm:hidden w-full text-left px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors flex items-center gap-2"
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                Toggle Theme
              </button>
              <button className="sm:hidden w-full text-left px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors flex items-center gap-2">
                <HelpCircle size={16} />
                Help
              </button>
              <button className="sm:hidden w-full text-left px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors flex items-center gap-2">
                <Settings size={16} />
                Settings
              </button>
              <div className="sm:hidden h-px bg-border my-1" />
              <button 
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-md transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
