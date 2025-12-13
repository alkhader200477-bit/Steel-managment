import React, { useState } from "react";
import { useStore, BUNDLE_SIZES, type BundleSize } from "@/context/store";
import { BookOpen, Check, Calendar, Truck, Save } from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";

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
    
    // Redirect to dashboard or show success? Prompt says "Update all tables".
    // Let's redirect to dashboard or just show success toast.
    // For now, I'll reset and show simple alert or just redirect.
    setLocation("/customer-stock"); // Go to customer stock to see the change
  };

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-amber-100 p-3 rounded-full">
          <BookOpen className="h-6 w-6 text-amber-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">دفتر اليوميات</h1>
          <p className="text-gray-500 text-sm">تسجيل عملية جديدة</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border p-8 space-y-8">
        {/* Row 1: Customer & Type */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">1. اسم العميل</label>
            <select
              required
              className="w-full p-3 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-amber-500"
              value={formData.customerId}
              onChange={e => setFormData({ ...formData, customerId: e.target.value })}
            >
              <option value="">اختر العميل...</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">2. نوع البندل</label>
            <div className="grid grid-cols-4 gap-2">
              {BUNDLE_SIZES.map(size => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFormData({ ...formData, bundleType: size })}
                  className={`p-2 rounded-lg border text-sm font-mono font-bold transition-all ${
                    formData.bundleType === size
                      ? "bg-amber-500 text-white border-amber-500 shadow-md"
                      : "bg-white hover:bg-gray-50"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Quantity & Sell Price */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">3. الكمية</label>
            <input
              type="number"
              required
              min="1"
              className="w-full p-3 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-amber-500 font-mono"
              value={formData.quantity}
              onChange={e => setFormData({ ...formData, quantity: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">4. سعر البيع</label>
            <select
              required
              className="w-full p-3 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-amber-500 font-mono"
              value={formData.sellPrice}
              onChange={e => setFormData({ ...formData, sellPrice: e.target.value })}
            >
              <option value="">اختر السعر...</option>
              <option value="8500">8500</option>
              <option value="9000">9000</option>
              <option value="9200">9200</option>
            </select>
          </div>
        </div>

        <div className="h-px bg-gray-100 my-4" />

        {/* Row 3: Merchant & Cost */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">5. اسم التاجر</label>
            <select
              required
              className="w-full p-3 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-amber-500"
              value={formData.merchantId}
              onChange={e => setFormData({ ...formData, merchantId: e.target.value })}
            >
              <option value="">اختر التاجر...</option>
              {merchants.map(m => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">6. سعر التاجر</label>
            <input
              type="number"
              required
              className="w-full p-3 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-amber-500 font-mono"
              value={formData.merchantPrice}
              onChange={e => setFormData({ ...formData, merchantPrice: e.target.value })}
            />
          </div>
        </div>

        {/* Row 4: Driver & Date */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">7. اسم السائق + رقمه</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="الاسم"
                required
                className="w-full p-3 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-amber-500"
                value={formData.driverName}
                onChange={e => setFormData({ ...formData, driverName: e.target.value })}
              />
              <input
                placeholder="الرقم"
                className="w-full p-3 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-amber-500 font-mono text-sm"
                value={formData.driverNumber}
                onChange={e => setFormData({ ...formData, driverNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">8. التاريخ</label>
            <div className="relative">
              <input
                type="date"
                required
                className="w-full p-3 pl-10 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-amber-500 font-mono text-right"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
              />
              <Calendar className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-amber-200 transition-all flex items-center justify-center gap-2 text-lg active:scale-[0.99]"
          >
            <Save className="w-6 h-6" />
            حفظ العملية
          </button>
        </div>
      </form>
    </div>
  );
}
