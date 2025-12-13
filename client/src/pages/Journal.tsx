import React, { useState } from "react";
import { useStore, BUNDLE_SIZES, type BundleSize } from "@/context/store";
import { BookOpen, Check, Calendar, Truck, Save, DollarSign, Package, ArrowDown } from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

export default function Journal() {
  const { customers, merchants, addOperation } = useStore();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    customerId: "",
    bundleType: "12" as BundleSize,
    quantity: "",
    sellPrice: "",
    merchantId: "",
    merchantPrice: "",
    driverName: "",
    driverNumber: "",
    date: format(new Date(), "yyyy-MM-dd"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addOperation({
      customerId: formData.customerId,
      merchantId: formData.merchantId,
      bundleType: formData.bundleType,
      quantity: Number(formData.quantity),
      sellPrice: Number(formData.sellPrice),
      merchantPrice: Number(formData.merchantPrice),
      driverName: formData.driverName,
      driverNumber: formData.driverNumber,
      date: formData.date,
      type: "sell"
    });
    
    setLocation("/customer-stock");
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-3">
         <div className="bg-amber-500 text-white p-2 rounded-xl">
           <BookOpen className="h-6 w-6" />
         </div>
         <div>
            <h1 className="text-2xl font-black text-slate-900">تسجيل عملية</h1>
            <p className="text-slate-500 text-xs font-bold">إضافة حركة بيع جديدة</p>
         </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Card 1: Product */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">1</div>
            <h3 className="font-bold text-gray-800">بيانات البيع</h3>
          </div>

          <div>
             <label className="text-xs font-bold text-gray-500 mb-1.5 block">العميل</label>
             <select
               required
               className="mobile-input py-3 text-base"
               value={formData.customerId}
               onChange={e => setFormData({ ...formData, customerId: e.target.value })}
             >
               <option value="">اختر العميل...</option>
               {customers.map(c => (
                 <option key={c.id} value={c.id}>{c.name}</option>
               ))}
             </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 mb-1.5 block">نوع البندل</label>
            <div className="grid grid-cols-4 gap-2">
              {BUNDLE_SIZES.map(size => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFormData({ ...formData, bundleType: size })}
                  className={cn(
                    "py-2 rounded-xl border-2 font-mono font-bold text-sm transition-all",
                    formData.bundleType === size
                      ? "bg-amber-500 text-white border-amber-500 shadow-md"
                      : "bg-white border-slate-100 text-slate-600"
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div>
               <label className="text-xs font-bold text-gray-500 mb-1.5 block">الكمية</label>
               <input
                 type="number"
                 required
                 className="mobile-input py-3 text-center font-mono"
                 value={formData.quantity}
                 onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                 placeholder="0"
               />
             </div>
             <div>
               <label className="text-xs font-bold text-gray-500 mb-1.5 block">سعر البيع</label>
               <select
                 required
                 className="mobile-input py-3 text-center font-mono text-base"
                 value={formData.sellPrice}
                 onChange={e => setFormData({ ...formData, sellPrice: e.target.value })}
               >
                 <option value="">السعر...</option>
                 <option value="8500">8500</option>
                 <option value="9000">9000</option>
                 <option value="9200">9200</option>
               </select>
             </div>
          </div>
        </div>

        {/* Card 2: Source */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs">2</div>
            <h3 className="font-bold text-gray-800">بيانات المصدر والنقل</h3>
          </div>

          <div>
             <label className="text-xs font-bold text-gray-500 mb-1.5 block">التاجر (المصدر)</label>
             <select
               required
               className="mobile-input py-3 text-base"
               value={formData.merchantId}
               onChange={e => setFormData({ ...formData, merchantId: e.target.value })}
             >
               <option value="">اختر التاجر...</option>
               {merchants.map(m => (
                 <option key={m.id} value={m.id}>{m.name}</option>
               ))}
             </select>
          </div>
          
          <div>
            <label className="text-xs font-bold text-gray-500 mb-1.5 block">سعر التاجر (الكلفة)</label>
            <input
               type="number"
               required
               className="mobile-input py-3 font-mono"
               value={formData.merchantPrice}
               onChange={e => setFormData({ ...formData, merchantPrice: e.target.value })}
               placeholder="السعر"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div>
               <label className="text-xs font-bold text-gray-500 mb-1.5 block">اسم السائق</label>
               <input
                 required
                 className="mobile-input py-3 text-sm"
                 value={formData.driverName}
                 onChange={e => setFormData({ ...formData, driverName: e.target.value })}
                 placeholder="الاسم"
               />
             </div>
             <div>
               <label className="text-xs font-bold text-gray-500 mb-1.5 block">رقم السائق</label>
               <input
                 className="mobile-input py-3 font-mono text-sm"
                 value={formData.driverNumber}
                 onChange={e => setFormData({ ...formData, driverNumber: e.target.value })}
                 placeholder="الرقم"
               />
             </div>
          </div>
          
          <div>
            <label className="text-xs font-bold text-gray-500 mb-1.5 block">التاريخ</label>
            <input
               type="date"
               required
               className="mobile-input py-3 font-mono text-center"
               value={formData.date}
               onChange={e => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
        </div>

        <button
          type="submit"
          className="mobile-button bg-slate-900 text-white hover:bg-slate-800 fixed bottom-[80px] left-4 right-4 w-auto shadow-2xl z-40"
        >
          <Save className="w-5 h-5" />
          حفظ العملية
        </button>
      </form>
    </div>
  );
}
