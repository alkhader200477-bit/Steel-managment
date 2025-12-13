import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Users, Factory, BookOpen, Settings, Lock, ArrowRight, TrendingUp } from "lucide-react";
import { useStore } from "@/context/store";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { enableAdminMode, operations } = useStore();
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState(false);

  const handleEditClick = () => {
    setShowAdminModal(true);
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (enableAdminMode(adminPassword)) {
      setShowAdminModal(false);
      setLocation("/edit");
    } else {
      setAdminError(true);
    }
  };

  const menuItems = [
    { 
      title: "مخزون العملاء", 
      icon: Users, 
      gradient: "from-blue-500 to-blue-600",
      href: "/customer-stock",
      description: "إدارة ومتابعة أرصدة العملاء",
      stat: "العملاء"
    },
    { 
      title: "مخزون التجار", 
      icon: Factory, 
      gradient: "from-emerald-500 to-emerald-600",
      href: "/merchant-stock",
      description: "إدارة ومتابعة أرصدة التجار",
      stat: "التجار"
    },
    { 
      title: "دفتر اليوميات", 
      icon: BookOpen, 
      gradient: "from-amber-500 to-orange-600",
      href: "/journal",
      description: "تسجيل العمليات اليومية",
      stat: "جديد"
    },
    { 
      title: "التعديل", 
      icon: Settings, 
      gradient: "from-slate-700 to-slate-800",
      action: handleEditClick,
      description: "تعديل العمليات والمخزون",
      stat: "إدارة"
    },
  ];

  return (
    <div className="py-6 space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="space-y-2 text-center md:text-right">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">نظام إدارة المخزون</h1>
          <p className="text-slate-500 text-lg font-medium">لوحة التحكم الرئيسية</p>
        </div>
        <div className="flex gap-4">
           <div className="text-center px-6 py-3 bg-gray-50 rounded-2xl border border-gray-100">
             <div className="text-sm text-gray-500 font-bold mb-1">العمليات اليوم</div>
             <div className="text-3xl font-black text-primary font-mono">{operations.filter(op => op.date === new Date().toISOString().split('T')[0]).length}</div>
           </div>
           <div className="text-center px-6 py-3 bg-gray-50 rounded-2xl border border-gray-100">
             <div className="text-sm text-gray-500 font-bold mb-1">إجمالي العمليات</div>
             <div className="text-3xl font-black text-slate-700 font-mono">{operations.length}</div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {menuItems.map((item, index) => {
          const Content = (
            <div className="relative overflow-hidden h-full">
              <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${item.gradient}`} />
              <div className="p-8 flex flex-col items-center text-center h-full relative z-10">
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center mb-6 shadow-lg transform group-hover:scale-110 transition-transform duration-500`}>
                  <item.icon className="w-10 h-10 text-white" strokeWidth={1.5} />
                </div>
                
                <h2 className="text-2xl font-bold text-slate-800 mb-2 group-hover:text-primary transition-colors">
                  {item.title}
                </h2>
                <p className="text-slate-500 leading-relaxed max-w-xs mx-auto">
                  {item.description}
                </p>
                
                <div className="mt-auto pt-8 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                  <span className="inline-flex items-center text-primary font-bold text-sm bg-primary/5 px-4 py-2 rounded-full">
                    الدخول للقسم <ArrowRight className="w-4 h-4 mr-2" />
                  </span>
                </div>
              </div>
              
              {/* Decorative Background Icon */}
              <item.icon className="absolute -bottom-10 -right-10 w-64 h-64 text-gray-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-0 pointer-events-none" />
            </div>
          );

          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="h-full"
            >
              {item.href ? (
                <Link href={item.href} className="block h-full">
                  <div className="group bg-white rounded-3xl shadow-sm hover:shadow-2xl border border-gray-100 transition-all duration-300 hover:-translate-y-1 h-full overflow-hidden">
                    {Content}
                  </div>
                </Link>
              ) : (
                <div onClick={item.action} className="group bg-white rounded-3xl shadow-sm hover:shadow-2xl border border-gray-100 transition-all duration-300 hover:-translate-y-1 h-full cursor-pointer overflow-hidden">
                  {Content}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Admin Password Modal - Styled */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="bg-slate-900 p-6 text-center">
               <Lock className="w-10 h-10 text-white mx-auto mb-3 opacity-80" />
               <h3 className="text-xl font-bold text-white">منطقة المشرفين</h3>
               <p className="text-slate-400 text-sm mt-1">يرجى إدخال رمز المرور للمتابعة</p>
            </div>
            
            <form onSubmit={handleAdminSubmit} className="p-8 space-y-6">
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => {
                  setAdminPassword(e.target.value);
                  setAdminError(false);
                }}
                className={`w-full px-4 py-4 text-center text-2xl tracking-[0.5em] font-bold border-2 rounded-xl focus:ring-4 focus:ring-slate-100 outline-none transition-all ${
                  adminError ? "border-red-500 bg-red-50 text-red-900" : "border-slate-100 bg-slate-50 text-slate-800 focus:border-slate-300"
                }`}
                placeholder="••••"
                autoFocus
                maxLength={4}
              />
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="flex-1 px-4 py-3 border-2 border-slate-100 rounded-xl hover:bg-slate-50 font-bold text-slate-600 transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-bold shadow-lg shadow-slate-900/20 transition-all active:scale-95"
                >
                  دخول
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
