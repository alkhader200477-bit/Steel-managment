import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Users, Factory, BookOpen, Settings, Lock } from "lucide-react";
import { useStore } from "@/context/store";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { enableAdminMode } = useStore();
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
      color: "bg-blue-500", 
      href: "/customer-stock",
      description: "إدارة ومتابعة أرصدة العملاء"
    },
    { 
      title: "مخزون التجار", 
      icon: Factory, 
      color: "bg-emerald-500", 
      href: "/merchant-stock",
      description: "إدارة ومتابعة أرصدة التجار"
    },
    { 
      title: "دفتر اليوميات", 
      icon: BookOpen, 
      color: "bg-amber-500", 
      href: "/journal",
      description: "تسجيل العمليات اليومية"
    },
    { 
      title: "التعديل", 
      icon: Settings, 
      color: "bg-slate-600", 
      action: handleEditClick,
      description: "تعديل العمليات والمخزون"
    },
  ];

  return (
    <div className="py-8 space-y-8">
      <div className="text-center space-y-2 mb-12">
        <h1 className="text-3xl font-bold text-gray-900">القائمة الرئيسية</h1>
        <p className="text-gray-500">اختر القسم للمتابعة</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {menuItems.map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            {item.href ? (
              <Link href={item.href}>
                <div className="group cursor-pointer bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 hover:-translate-y-1 h-full flex flex-col items-center text-center">
                  <div className={`${item.color} w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <item.icon className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h2>
                  <p className="text-gray-500 text-sm">{item.description}</p>
                </div>
              </Link>
            ) : (
              <div onClick={item.action} className="group cursor-pointer bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 hover:-translate-y-1 h-full flex flex-col items-center text-center">
                <div className={`${item.color} w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <item.icon className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h2>
                <p className="text-gray-500 text-sm">{item.description}</p>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Admin Password Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <div className="text-center">
              <div className="mx-auto bg-slate-100 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                <Lock className="w-6 h-6 text-slate-600" />
              </div>
              <h3 className="text-lg font-bold">كلمة مرور المشرف</h3>
            </div>
            
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => {
                  setAdminPassword(e.target.value);
                  setAdminError(false);
                }}
                className={`w-full px-4 py-2 text-center text-lg border rounded-lg focus:ring-2 focus:ring-slate-500 outline-none ${
                  adminError ? "border-red-500 bg-red-50" : "border-gray-200"
                }`}
                placeholder="أدخل الرمز"
                autoFocus
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdminModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 font-bold shadow-lg shadow-slate-600/20"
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
