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
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="bg-amber-500 text-white p-2 rounded-lg">
              <BookOpen className="h-6 w-6" />
            </div>
            دفتر اليوميات
          </h1>
          <p className="text-slate-500 mt-1 font-medium">تسجيل العمليات اليومية (بيع وتوزيع)</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Section 1: Product Details */}
        <div className="p-8 space-y-8">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
             <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold">1</div>
             <h3 className="text-lg font-bold text-slate-800">بيانات البضاعة والعميل</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">اسم العميل</label>
              <div className="relative">
                <select
                  required
                  className="w-full p-4 rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all appearance-none font-bold text-slate-700"
                  value={formData.customerId}
                  onChange={e => setFormData({ ...formData, customerId: e.target.value })}
                >
                  <option value="">اختر العميل...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <ArrowDown className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">نوع البندل</label>
              <div className="grid grid-cols-4 gap-3">
                {BUNDLE_SIZES.map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFormData({ ...formData, bundleType: size })}
                    className={cn(
                      "p-3 rounded-xl border-2 text-sm font-mono font-bold transition-all",
                      formData.bundleType === size
                        ? "bg-amber-500 text-white border-amber-500 shadow-lg scale-105"
                        : "bg-white border-slate-100 hover:border-amber-200 hover:bg-amber-50 text-slate-600"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">الكمية</label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min="1"
                  className="w-full p-4 pl-12 rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 font-mono font-bold text-lg"
                  value={formData.quantity}
                  onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="0"
                />
                <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">سعر البيع</label>
              <div className="flex gap-3">
                {[8500, 9000, 9200].map(price => (
                  <button
                     key={price}
                     type="button"
                     onClick={() => setFormData({ ...formData, sellPrice: price.toString() })}
                     className={cn(
                       "flex-1 py-3 rounded-xl border-2 font-mono font-bold text-sm transition-all",
                       formData.sellPrice === price.toString()
                         ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
                         : "bg-white border-slate-100 hover:border-emerald-200 text-slate-600"
                     )}
                  >
                    {price}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* Section 2: Merchant & Logistics */}
        <div className="p-8 space-y-8 bg-slate-50/50">
          <div className="flex items-center gap-3 border-b border-slate-200/60 pb-4">
             <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">2</div>
             <h3 className="text-lg font-bold text-slate-800">بيانات المصدر والنقل</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">اسم التاجر (المصدر)</label>
              <div className="relative">
                <select
                  required
                  className="w-full p-4 rounded-xl border-2 border-slate-200 bg-white outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 transition-all appearance-none font-bold text-slate-700"
                  value={formData.merchantId}
                  onChange={e => setFormData({ ...formData, merchantId: e.target.value })}
                >
                  <option value="">اختر التاجر...</option>
                  {merchants.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <ArrowDown className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">سعر التاجر (الكلفة)</label>
              <div className="relative">
                <input
                  type="number"
                  required
                  className="w-full p-4 pl-12 rounded-xl border-2 border-slate-200 bg-white outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 font-mono font-bold text-lg"
                  value={formData.merchantPrice}
                  onChange={e => setFormData({ ...formData, merchantPrice: e.target.value })}
                  placeholder="0"
                />
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">بيانات السائق</label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="اسم السائق"
                  required
                  className="w-full p-4 rounded-xl border-2 border-slate-200 bg-white outline-none focus:ring-4 focus:ring-slate-100 focus:border-slate-400 font-bold"
                  value={formData.driverName}
                  onChange={e => setFormData({ ...formData, driverName: e.target.value })}
                />
                <input
                  placeholder="رقم الهاتف"
                  className="w-full p-4 rounded-xl border-2 border-slate-200 bg-white outline-none focus:ring-4 focus:ring-slate-100 focus:border-slate-400 font-mono font-bold text-sm"
                  value={formData.driverNumber}
                  onChange={e => setFormData({ ...formData, driverNumber: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700">تاريخ العملية</label>
              <div className="relative">
                <input
                  type="date"
                  required
                  className="w-full p-4 pl-12 rounded-xl border-2 border-slate-200 bg-white outline-none focus:ring-4 focus:ring-slate-100 focus:border-slate-400 font-mono font-bold text-right"
                  value={formData.date}
                  onChange={e => setFormData({ ...formData, date: e.target.value })}
                />
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 bg-slate-100 border-t border-slate-200">
          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-amber-600 text-white font-bold py-5 rounded-xl shadow-xl shadow-slate-900/10 hover:shadow-amber-600/20 transition-all flex items-center justify-center gap-3 text-lg active:scale-[0.99] group"
          >
            <Save className="w-6 h-6 group-hover:scale-110 transition-transform" />
            حفظ العملية وترحيل الأرصدة
          </button>
        </div>
      </form>
    </div>
  );
}
