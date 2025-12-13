import React, { useState, useMemo } from "react";
import { useStore, BUNDLE_SIZES, type BundleSize } from "@/context/store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatNumber, cn } from "@/lib/utils";
import { Plus, Factory } from "lucide-react";
import { motion } from "framer-motion";

export default function MerchantStock() {
  const { merchants, getMerchantStock, addMerchant, operations, customers } = useStore();
  const [activeTab, setActiveTab] = useState("general");

  // State for Special View
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>("");
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);

  // State for Add View
  const [newMerchant, setNewMerchant] = useState({
    name: "",
    initialStock: { "8": 0, "12": 0, "14": 0, "16": 0 } as Record<BundleSize, number>,
  });

  // Calculate General View Data
  const generalData = useMemo(() => {
    return merchants.map(m => {
      const stock = getMerchantStock(m.id);
      return {
        ...m,
        stock
      };
    });
  }, [merchants, getMerchantStock]);

  const grandTotals = useMemo(() => {
    const totals = { "8": 0, "12": 0, "14": 0, "16": 0, total: 0 };
    generalData.forEach(m => {
      totals["8"] += m.stock.remaining["8"];
      totals["12"] += m.stock.remaining["12"];
      totals["14"] += m.stock.remaining["14"];
      totals["16"] += m.stock.remaining["16"];
      totals.total += m.stock.totalRemaining;
    });
    return totals;
  }, [generalData]);

  // Special View Logic
  const selectedMerchantData = selectedMerchantId ? getMerchantStock(selectedMerchantId) : null;
  
  // Note: For merchants, the "Price" filter in Special View refers to "Merchant Price" or "Sell Price"?
  // The requirement says: "Same steps as Customer Stock... Step 2: Choose Price".
  // For merchants, "Price" usually means the price we BOUGHT from them.
  // Or maybe it's the price we sold TO THE CUSTOMER?
  // "Here the buyer is the Customer."
  // Let's assume the filter is on "Merchant Price" (Cost).
  // Or maybe we filter by the Sell Price to see profitability?
  // Given the context "Stock of Merchants", it likely tracks what we took from them at what cost.
  // Let's assume it filters by `merchantPrice`.
  // BUT the prompt says "Choose Price: 8500, 9000...". These are SELL prices usually.
  // If we filter Merchant Stock by Sell Price, it tells us "How much stock from this merchant was sold at 9000".
  // This seems more useful for profit analysis.
  // Let's stick to the prompt's explicit list: "8500, 9000, 9200" which were Sell Prices.
  
  const filteredOperations = useMemo(() => {
    if (!selectedMerchantId || !selectedPrice) return [];
    return operations.filter(op => 
      op.merchantId === selectedMerchantId && 
      op.sellPrice === selectedPrice // Using Sell Price as per UI implication
    );
  }, [selectedMerchantId, selectedPrice, operations]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMerchant(newMerchant);
    setNewMerchant({
      name: "",
      initialStock: { "8": 0, "12": 0, "14": 0, "16": 0 },
    });
    setActiveTab("general");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Factory className="h-6 w-6 text-emerald-600" />
          مخزون التجار
        </h1>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-12">
          <TabsTrigger value="general" className="text-base data-[state=active]:text-emerald-700">عام</TabsTrigger>
          <TabsTrigger value="special" className="text-base data-[state=active]:text-emerald-700">خاص</TabsTrigger>
          <TabsTrigger value="add" className="text-base data-[state=active]:text-emerald-700">إضافة تاجر</TabsTrigger>
        </TabsList>

        {/* GENERAL TAB */}
        <TabsContent value="general" className="mt-6">
          <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="p-4 font-bold text-gray-700">اسم التاجر</th>
                    <th className="p-4 font-bold text-gray-700 text-center">أبو 8</th>
                    <th className="p-4 font-bold text-gray-700 text-center">أبو 12</th>
                    <th className="p-4 font-bold text-gray-700 text-center">أبو 14</th>
                    <th className="p-4 font-bold text-gray-700 text-center">أبو 16</th>
                    <th className="p-4 font-bold text-gray-900 text-center bg-gray-100">الإجمالي الكلي</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {generalData.map((merchant) => (
                    <tr key={merchant.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 font-medium">{merchant.name}</td>
                      <td className="p-4 text-center font-mono text-gray-600">{formatNumber(merchant.stock.remaining["8"])}</td>
                      <td className="p-4 text-center font-mono text-gray-600">{formatNumber(merchant.stock.remaining["12"])}</td>
                      <td className="p-4 text-center font-mono text-gray-600">{formatNumber(merchant.stock.remaining["14"])}</td>
                      <td className="p-4 text-center font-mono text-gray-600">{formatNumber(merchant.stock.remaining["16"])}</td>
                      <td className="p-4 text-center font-bold font-mono bg-emerald-50/50 text-emerald-700">{formatNumber(merchant.stock.totalRemaining)}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-100 border-t-2 border-gray-200 font-bold">
                    <td className="p-4">الإجمالي</td>
                    <td className="p-4 text-center font-mono">{formatNumber(grandTotals["8"])}</td>
                    <td className="p-4 text-center font-mono">{formatNumber(grandTotals["12"])}</td>
                    <td className="p-4 text-center font-mono">{formatNumber(grandTotals["14"])}</td>
                    <td className="p-4 text-center font-mono">{formatNumber(grandTotals["16"])}</td>
                    <td className="p-4 text-center font-mono bg-emerald-100 text-emerald-800">{formatNumber(grandTotals.total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* SPECIAL TAB */}
        <TabsContent value="special" className="mt-6 space-y-8">
          {/* Step 1: Select Merchant */}
          <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
            <label className="block font-medium text-gray-700">اختر التاجر</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {merchants.map(m => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedMerchantId(m.id);
                    setSelectedPrice(null);
                  }}
                  className={cn(
                    "p-3 rounded-lg border text-center transition-all",
                    selectedMerchantId === m.id 
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-200" 
                      : "bg-white hover:bg-gray-50 hover:border-gray-300"
                  )}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {selectedMerchantId && selectedMerchantData && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Step 2: Prices */}
              <div className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
                <div className="flex justify-between items-end">
                  <label className="block font-medium text-gray-700">اختر السعر (سعر البيع)</label>
                  <div className="text-sm bg-gray-100 px-3 py-1 rounded-full text-gray-600">
                    الإجمالي لكل الأسعار: <span className="font-bold text-gray-900 font-mono">{formatNumber(selectedMerchantData.totalRemaining)}</span>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  {[8500, 9000, 9200].map(price => (
                    <button
                      key={price}
                      onClick={() => setSelectedPrice(price)}
                      className={cn(
                        "px-6 py-3 rounded-lg border text-lg font-bold font-mono transition-all",
                        selectedPrice === price
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-200"
                          : "bg-white hover:bg-gray-50"
                      )}
                    >
                      {formatNumber(price)}
                    </button>
                  ))}
                </div>
              </div>

              {selectedPrice && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  {/* Step 3: Fixed Table */}
                  <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                     <div className="bg-gray-50 px-6 py-3 border-b font-bold text-gray-700">ملخص الرصيد</div>
                     <table className="w-full text-center">
                       <thead className="bg-gray-50/50 text-xs text-gray-500 uppercase">
                         <tr>
                           <th className="p-3">الحالة</th>
                           <th className="p-3">أبو 8</th>
                           <th className="p-3">أبو 12</th>
                           <th className="p-3">أبو 14</th>
                           <th className="p-3">أبو 16</th>
                           <th className="p-3 bg-gray-50">الإجمالي</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y font-mono text-lg">
                         <tr>
                           <td className="p-4 font-sans font-bold text-gray-600">الأصل</td>
                           <td className="p-4">{formatNumber(selectedMerchantData.original["8"])}</td>
                           <td className="p-4">{formatNumber(selectedMerchantData.original["12"])}</td>
                           <td className="p-4">{formatNumber(selectedMerchantData.original["14"])}</td>
                           <td className="p-4">{formatNumber(selectedMerchantData.original["16"])}</td>
                           <td className="p-4 bg-gray-50 font-bold">{formatNumber(selectedMerchantData.totalOriginal)}</td>
                         </tr>
                         <tr>
                           <td className="p-4 font-sans font-bold text-emerald-600">المتبقي</td>
                           <td className="p-4 text-emerald-600">{formatNumber(selectedMerchantData.remaining["8"])}</td>
                           <td className="p-4 text-emerald-600">{formatNumber(selectedMerchantData.remaining["12"])}</td>
                           <td className="p-4 text-emerald-600">{formatNumber(selectedMerchantData.remaining["14"])}</td>
                           <td className="p-4 text-emerald-600">{formatNumber(selectedMerchantData.remaining["16"])}</td>
                           <td className="p-4 bg-emerald-50 font-bold text-emerald-700">{formatNumber(selectedMerchantData.totalRemaining)}</td>
                         </tr>
                         <tr className="bg-gray-100 border-t-2">
                           <td colSpan={5} className="p-4 text-left font-sans font-bold text-gray-600">إجمالي الإجمالي</td>
                           <td className="p-4 font-bold text-xl">{formatNumber(selectedMerchantData.totalRemaining)}</td>
                         </tr>
                       </tbody>
                     </table>
                  </div>

                  {/* Step 4: Operations Details */}
                  <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <div className="bg-gray-50 px-6 py-3 border-b font-bold text-gray-700 flex justify-between items-center">
                      <span>تفاصيل العمليات (سعر {selectedPrice})</span>
                      <span className="text-xs font-normal text-gray-500">عدد العمليات: {filteredOperations.length}</span>
                    </div>
                    {filteredOperations.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-right text-sm">
                          <thead className="bg-gray-50 text-gray-500">
                            <tr>
                              <th className="p-3">رقم العملية</th>
                              <th className="p-3">التاريخ</th>
                              <th className="p-3">السائق / رقم</th>
                              <th className="p-3">المشتري (العميل)</th>
                              <th className="p-3">النوع</th>
                              <th className="p-3">الكمية</th>
                              <th className="p-3">السعر</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {filteredOperations.map(op => {
                              const customerName = customers.find(c => c.id === op.customerId)?.name || `عميل #${op.customerId}`;
                              return (
                                <tr key={op.id} className="hover:bg-gray-50">
                                  <td className="p-3 font-mono">#{op.id}</td>
                                  <td className="p-3 font-mono">{op.date}</td>
                                  <td className="p-3">
                                    <div className="font-medium">{op.driverName}</div>
                                    <div className="text-xs text-gray-400 font-mono">{op.driverNumber}</div>
                                  </td>
                                  <td className="p-3 text-gray-600">
                                    {customerName}
                                  </td>
                                  <td className="p-3">
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                      أبو {op.bundleType}
                                    </span>
                                  </td>
                                  <td className="p-3 font-mono font-bold">{formatNumber(op.quantity)}</td>
                                  <td className="p-3 font-mono text-emerald-600">{formatNumber(op.sellPrice)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-8 text-center text-gray-500">لا توجد عمليات بهذا السعر</div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </TabsContent>

        {/* ADD TAB */}
        <TabsContent value="add" className="mt-6">
          <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border p-8">
             <h2 className="text-xl font-bold mb-6 pb-4 border-b text-emerald-700">إضافة تاجر جديد</h2>
             <form onSubmit={handleAddSubmit} className="space-y-6">
               <div className="space-y-2">
                 <label className="text-sm font-medium">اسم التاجر</label>
                 <input
                   required
                   className="w-full p-3 rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                   value={newMerchant.name}
                   onChange={e => setNewMerchant({...newMerchant, name: e.target.value})}
                 />
               </div>

               <div className="space-y-4">
                 <label className="block text-sm font-medium">أصل البضاعة (الرصيد الافتتاحي)</label>
                 <div className="grid grid-cols-4 gap-4">
                   {BUNDLE_SIZES.map(size => (
                     <div key={size} className="space-y-1 text-center">
                       <label className="text-xs text-gray-500 block">أبو {size}</label>
                       <input
                         type="number"
                         min="0"
                         className="w-full p-2 text-center rounded-lg border bg-gray-50 outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                         value={newMerchant.initialStock[size]}
                         onChange={e => setNewMerchant({
                           ...newMerchant, 
                           initialStock: { ...newMerchant.initialStock, [size]: Number(e.target.value) }
                         })}
                       />
                     </div>
                   ))}
                 </div>
               </div>

               <div className="pt-4">
                 <button 
                   type="submit"
                   className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-lg shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2"
                 >
                   <Plus className="w-5 h-5" />
                   حفظ التاجر
                 </button>
               </div>
             </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
