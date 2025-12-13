import React from "react";
import { Link, useLocation } from "wouter";
import { useStore } from "@/context/store";
import { cn } from "@/lib/utils";
import { LogOut, Home, Menu, LayoutGrid } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useStore();
  const [location] = useLocation();

  if (!isAuthenticated) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-foreground pb-20 selection:bg-primary/20">
      {/* Modern Top Navigation */}
      <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            
            {/* Logo Area */}
            <Link href="/" className="flex items-center gap-3 group cursor-pointer">
              <div className="bg-primary text-white p-2.5 rounded-xl shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
                <LayoutGrid className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-xl text-slate-900 tracking-tight leading-none">نظام المخزون</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Enterprise Edition</span>
              </div>
            </Link>
            
            {/* Actions */}
            <div className="flex items-center gap-3">
               {location !== "/" && (
                 <Link href="/">
                   <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-all font-bold text-sm">
                     <Home className="h-4 w-4" />
                     <span className="hidden sm:inline">الرئيسية</span>
                   </button>
                 </Link>
               )}
               
               <div className="h-8 w-px bg-slate-200 mx-1 hidden sm:block" />
               
               <button 
                onClick={logout} 
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 transition-all font-bold text-sm border border-transparent hover:border-red-100"
               >
                 <LogOut className="h-4 w-4" />
                 <span className="hidden sm:inline">خروج</span>
               </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto p-4 lg:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        {children}
      </main>
    </div>
  );
}
