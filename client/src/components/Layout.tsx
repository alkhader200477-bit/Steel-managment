import React from "react";
import { Link, useLocation } from "wouter";
import { useStore } from "@/context/store";
import { cn } from "@/lib/utils";
import { LogOut, Home, Users, Factory, BookOpen, Settings } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useStore();
  const [location] = useLocation();

  if (!isAuthenticated) return <div className="bg-[#f8fafc] min-h-screen">{children}</div>;

  const navItems = [
    { href: "/customer-stock", icon: Users, label: "العملاء" },
    { href: "/merchant-stock", icon: Factory, label: "التجار" },
    { href: "/", icon: Home, label: "الرئيسية" },
    { href: "/journal", icon: BookOpen, label: "اليومية" },
    { href: "/edit", icon: Settings, label: "الإدارة" },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-foreground pb-24 selection:bg-primary/20">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm safe-area-top">
        <div className="flex items-center gap-2">
           <div className="bg-primary text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-lg shadow-primary/30 shadow-lg">
             M
           </div>
           <span className="font-black text-lg text-slate-800 tracking-tight">نظام المخزون</span>
        </div>
        <button 
          onClick={logout}
          className="p-2 rounded-full hover:bg-red-50 text-red-500 transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="container mx-auto p-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex flex-col items-center justify-center w-16 h-full gap-1 transition-all active:scale-90",
                  isActive ? "text-primary" : "text-slate-400 hover:text-slate-600"
                )}>
                  <div className={cn(
                    "p-1.5 rounded-xl transition-all",
                    isActive && "bg-primary/10"
                  )}>
                    <item.icon className={cn("w-6 h-6", isActive && "fill-current")} strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  <span className="text-[10px] font-bold">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
