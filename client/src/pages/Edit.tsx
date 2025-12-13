import React, { useState } from "react";
import { useStore, BUNDLE_SIZES, type BundleSize } from "@/context/store";
import { Edit as EditIcon, Search, Save, Trash2, AlertTriangle, X } from "lucide-react";
import { format } from "date-fns";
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

  const filteredOperations = searchId 
    ? operations.filter(op => op.id.includes(searchId))
    : operations;
    
  const displayOperations = searchId ? filteredOperations : operations.slice().reverse().slice(0, 20);

  const startEdit = (op: any) => {
    setEditingOp(op.id);
    setFormData({ ...op });
  };

  const cancelEdit = () => {
    setEditingOp(null);
    setFormData(null);
  };

  const saveEdit = () => {
    alert("تم حفظ التعديلات وتحديث الأرصدة (محاكاة)");
    setEditingOp(null);
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 overflow-hidden relative">
        <div className="relative z-10">
           <h1 className="text-3xl font-black flex items-center gap-3 mb-2">
             <div className="bg-white/10 p-2 rounded-xl"><EditIcon className="h-6 w-6" /></div>
             شاشة التعديل والمراقبة
           </h1>
           <p className="text-slate-400 font-medium">وضع المشرف العام - لديك صلاحيات كاملة</p>
        </div>
        <div className="relative z-10 bg-red-500/10 px-6 py-3 rounded-2xl border border-red-500/20 flex items-center gap-3 backdrop-blur-sm">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <span className="font-bold text-red-200">كن حذراً عند التعديل</span>
        </div>
        
        {/* Background Pattern */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-800/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex gap-4">
        <div className="relative flex-1">
          <input
            className="w-full p-4 pl-12 rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-slate-100 focus:border-slate-400 font-mono font-bold text-lg transition-all"
            placeholder="بحث برقم العملية..."
            value={searchId}
            onChange={e => setSearchId(e.target.value)}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
        </div>
      </div>

      {/* Operations List */}
      <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th className="p-4 font-bold">رقم العملية</th>
                <th className="p-4 font-bold">التاريخ</th>
                <th className="p-4 font-bold">العميل</th>
                <th className="p-4 font-bold">التاجر</th>
                <th className="p-4 font-bold">الكمية</th>
                <th className="p-4 font-bold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {displayOperations.map(op => (
                <tr key={op.id} className={cn("transition-colors", editingOp === op.id ? "bg-blue-50/50" : "hover:bg-slate-50/50")}>
                  {editingOp === op.id ? (
                    /* Edit Mode Row */
                    <>
                      <td className="p-4 font-mono text-slate-400">#{op.id}</td>
                      <td className="p-4"><input type="date" className="w-full p-2 border rounded-lg font-mono text-xs" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} /></td>
                      <td className="p-4">
                        <select className="w-full p-2 border rounded-lg text-xs font-bold" value={formData.customerId} onChange={e => setFormData({...formData, customerId: e.target.value})}>
                          {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </td>
                      <td className="p-4">
                        <select className="w-full p-2 border rounded-lg text-xs font-bold" value={formData.merchantId} onChange={e => setFormData({...formData, merchantId: e.target.value})}>
                           {merchants.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </td>
                      <td className="p-4 flex gap-2">
                         <input className="w-12 p-2 border rounded-lg font-mono text-center font-bold" value={formData.bundleType} onChange={e => setFormData({...formData, bundleType: e.target.value})} />
                         <input type="number" className="w-20 p-2 border rounded-lg font-mono text-center font-bold" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} />
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button onClick={saveEdit} className="p-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-lg shadow-emerald-500/20"><Save className="w-4 h-4" /></button>
                          <button onClick={cancelEdit} className="p-2 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300"><X className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </>
                  ) : (
                    /* View Mode Row */
                    <>
                      <td className="p-4 font-mono font-bold text-slate-700">#{op.id}</td>
                      <td className="p-4 font-mono text-slate-500">{op.date}</td>
                      <td className="p-4 font-bold text-slate-600">
                        {customers.find(c => c.id === op.customerId)?.name}
                      </td>
                      <td className="p-4 font-bold text-slate-600">
                        {merchants.find(m => m.id === op.merchantId)?.name}
                      </td>
                      <td className="p-4">
                        <span className="font-black font-mono text-lg text-slate-800">{op.quantity}</span> <span className="text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500">أبو {op.bundleType}</span>
                      </td>
                      <td className="p-4">
                        <button 
                          onClick={() => startEdit(op)}
                          className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 hover:border-slate-300 text-xs font-bold transition-all shadow-sm"
                        >
                          تعديل
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
