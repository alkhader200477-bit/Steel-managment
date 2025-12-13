import React, { useState } from "react";
import { useLocation } from "wouter";
import { useStore } from "@/context/store";
import { Lock, ArrowLeft, ShieldCheck } from "lucide-react";

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const { login, isAuthenticated } = useStore();
  const [, setLocation] = useLocation();

  if (isAuthenticated) {
    setLocation("/");
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(password)) {
      setLocation("/");
    } else {
      setError(true);
      setPassword("");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4 relative overflow-hidden">
      {/* Abstract Background Shapes */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-blue-100/50 rounded-full blur-3xl opacity-60" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-100/50 rounded-full blur-3xl opacity-60" />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-200/50 overflow-hidden relative z-10 border border-white/50">
        <div className="p-10 pb-0 text-center">
          <div className="mx-auto bg-gradient-to-br from-blue-600 to-indigo-700 w-20 h-20 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/30 transform rotate-3">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">مرحباً بك</h1>
          <p className="text-slate-500 font-medium">نظام إدارة المخزون المركزي</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="space-y-4">
            <label className="text-sm font-bold text-slate-700 block">كلمة المرور</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                className={`w-full px-6 py-4 rounded-xl border-2 outline-none transition-all text-center text-2xl tracking-[0.5em] font-bold placeholder:tracking-normal ${
                  error 
                    ? "border-red-200 bg-red-50 text-red-900 focus:ring-4 focus:ring-red-100" 
                    : "border-slate-100 bg-slate-50 text-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:bg-white"
                }`}
                placeholder="••••"
                autoFocus
              />
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Lock className={`w-5 h-5 ${error ? "text-red-400" : "text-slate-400"}`} />
              </div>
            </div>
            
            {error && (
              <div className="flex items-center justify-center gap-2 text-red-500 text-sm font-bold bg-red-50 py-2 rounded-lg animate-pulse">
                <span>كلمة المرور غير صحيحة</span>
              </div>
            )}
          </div>
          
          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all shadow-xl shadow-slate-900/20 active:scale-[0.98] flex items-center justify-center gap-3 group"
          >
            <span>تسجيل الدخول</span>
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>
        </form>
        
        <div className="bg-slate-50 p-4 text-center border-t border-slate-100">
          <p className="text-xs text-slate-400 font-semibold">Protected System • v1.0.0</p>
        </div>
      </div>
    </div>
  );
}
