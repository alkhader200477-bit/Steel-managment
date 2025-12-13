import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Users, Factory, BookOpen, Settings, Lock, ArrowLeft, TrendingUp, Calendar } from "lucide-react";
import { useStore } from "@/context/store";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { operations } = useStore();

  const todayOps = operations.filter(op => op.date === new Date().toISOString().split('T')[0]).length;

  const cards = [
    { 
      title: "مخزون العملاء", 
      icon: Users, 
      color: "bg-blue-500", 
      href: "/customer-stock",
      desc: "أرصدة وديون العملاء"
    },
    { 
      title: "مخزون التجار", 
      icon: Factory, 
      color: "bg-emerald-500", 
      href: "/merchant-stock",
      desc: "حسابات الموردين"
    },
    { 
      title: "دفتر اليوميات", 
      icon: BookOpen, 
      color: "bg-amber-500", 
      href: "/journal",
      desc: "تسجيل حركة جديدة"
    },
    { 
      title: "إدارة النظام", 
      icon: Settings, 
      color: "bg-slate-700", 
      href: "/edit",
      desc: "تعديل ومراجعة"
    },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Welcome Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white shadow-xl shadow-slate-900/20 relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-slate-400 text-sm font-medium mb-1">ملخص اليوم</p>
          <h1 className="text-4xl font-black mb-4">{todayOps} <span className="text-lg font-normal text-slate-400">عملية</span></h1>
          <div className="flex gap-2">
            <div className="bg-white/10 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {new Date().toLocaleDateString('ar-EG')}
            </div>
            <div className="bg-green-500/20 text-green-300 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> نشط
            </div>
          </div>
        </div>
        <div className="absolute right-[-20px] bottom-[-20px] w-32 h-32 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute top-[-20px] left-[-20px] w-32 h-32 bg-blue-500/20 rounded-full blur-3xl" />
      </div>

      {/* Menu Grid */}
      <div className="grid grid-cols-2 gap-4">
        {cards.map((card, i) => (
          <Link key={i} href={card.href}>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 active:scale-95 transition-transform h-full flex flex-col"
            >
              <div className={`${card.color} w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg mb-4`}>
                <card.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg">{card.title}</h3>
              <p className="text-slate-400 text-xs mt-1">{card.desc}</p>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Quick Actions or Recent Activity could go here */}
      <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100">
        <h3 className="font-bold text-blue-900 mb-2">تلميح سريع</h3>
        <p className="text-sm text-blue-700">يمكنك التنقل بين الأقسام بسرعة باستخدام الشريط السفلي.</p>
      </div>
    </div>
  );
}
