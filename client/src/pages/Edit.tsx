import React, { useState } from "react";
import { useStore } from "@/context/store";
import { Edit as EditIcon, Search, Save, Trash2, AlertTriangle, X } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

export default function Edit() {
  const { operations, customers, merchants, isAdminMode } = useStore();
  const [, setLocation] = useLocation();
  const [searchId, setSearchId] = useState("");
  const [editingOp, setEditingOp] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>(null);

  if (!isAdminMode) {
    setLocation("/");
    return null;
  }

  const filteredOperations = searchId ? operations.filter(op => op.id.includes(searchId)) : operations;
  const displayOperations = searchId ? filteredOperations : operations.slice().reverse().slice(0, 20);

  const startEdit = (op: any) => { setEditingOp(op.id); setFormData({ ...op }); };
  const cancelEdit = () => { setEditingOp(null); setFormData(null); };
  const saveEdit = () => { alert("تم حفظ التعديلات (محاكاة)"); setEditingOp(null); };

  return (
    <div className="space-y-4 pb-24">
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="relative z-10">
           <h1 className="text-2xl font-black mb-1">شاشة التعديل</h1>
           <p className="text-slate-400 text-sm">تعديل العمليات (صلاحية مشرف)</p>
        </div>
        <AlertTriangle className="absolute right-[-10px] bottom-[-10px] w-24 h-24 text-red-500/10" />
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 sticky top-[70px] z-30">
        <div className="relative">
          <input
            className="w-full p-3 pl-10 rounded-xl bg-gray-50 outline-none font-mono font-bold text-right"
            placeholder="بحث برقم العملية..."
            value={searchId}
            onChange={e => setSearchId(e.target.value)}
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        </div>
      </div>

      <div className="space-y-3">
        {displayOperations.map(op => (
          <div key={op.id} className={cn("bg-white p-4 rounded-2xl border shadow-sm transition-all", editingOp === op.id ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-100")}>
            {editingOp === op.id ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="font-mono font-bold text-gray-400">#{op.id}</span>
                  <div className="flex gap-2">
                    <button onClick={saveEdit} className="bg-green-500 text-white p-2 rounded-lg"><Save className="w-4 h-4" /></button>
                    <button onClick={cancelEdit} className="bg-gray-100 text-gray-500 p-2 rounded-lg"><X className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" className="mobile-input p-2 text-xs" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                  <input className="mobile-input p-2 text-xs" type="number" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} />
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-center">
                 <div>
                   <div className="flex items-center gap-2 mb-1">
                     <span className="font-mono text-xs font-bold text-slate-400">#{op.id}</span>
                     <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-bold">{op.date}</span>
                   </div>
                   <div className="font-bold text-slate-800 text-sm">{customers.find(c => c.id === op.customerId)?.name}</div>
                 </div>
                 <div className="flex items-center gap-3">
                    <div className="text-left">
                      <div className="font-black font-mono text-lg text-slate-800">{op.quantity}</div>
                      <div className="text-[10px] text-gray-400 font-bold">أبو {op.bundleType}</div>
                    </div>
                    <button onClick={() => startEdit(op)} className="bg-slate-50 text-slate-600 p-2 rounded-xl border border-slate-100">
                      <EditIcon className="w-4 h-4" />
                    </button>
                 </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
