import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { UploadProvider } from "@/components/upload/upload-context";

export default async function DriveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <UploadProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <Sidebar user={user} className="hidden md:flex" />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header user={user} />
          <main className="flex-1 overflow-y-auto bg-muted/20 relative pb-20 md:pb-0">
            {children}
          </main>
        </div>
        <MobileNav />
      </div>
    </UploadProvider>
  );
}
