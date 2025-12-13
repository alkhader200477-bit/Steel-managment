import React from "react";
import { Link, useLocation } from "wouter";
import { useStore } from "@/context/store";
import { cn } from "@/lib/utils";
import { LogOut, Home, Menu } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useStore();
  const [location] = useLocation();

  if (!isAuthenticated) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background font-sans text-foreground pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center px-4">
          <div className="flex flex-1 items-center justify-between">
            <Link href="/" className="flex items-center space-x-2 space-x-reverse font-bold text-lg text-primary">
              <span>نظام المخزون</span>
            </Link>
            
            <div className="flex items-center gap-4">
               {location !== "/" && (
                 <Link href="/">
                   <span className="p-2 rounded-full hover:bg-secondary cursor-pointer transition-colors">
                     <Home className="h-5 w-5" />
                   </span>
                 </Link>
               )}
               <button onClick={logout} className="p-2 rounded-full hover:bg-destructive/10 hover:text-destructive transition-colors">
                 <LogOut className="h-5 w-5" />
               </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container p-4 mx-auto animate-in fade-in duration-500">
        {children}
      </main>
    </div>
  );
}
