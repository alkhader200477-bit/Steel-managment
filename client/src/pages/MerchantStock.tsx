import React, { useState, useMemo } from "react";
import { useStore, BUNDLE_SIZES, type BundleSize } from "@/context/store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatNumber, cn } from "@/lib/utils";
import { Plus, Factory, Search, Filter, ArrowDown, Wallet, FileText } from "lucide-react";
import { motion } from "framer-motion";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function MerchantStock() {
  const { merchants, getMerchantStock, addMerchant, operations, customers } = useStore();
  const [activeTab, setActiveTab] = useState("general");

  // State for Special View
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>("");
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);

  // State for Add View
  const [newMerchant, setNewMerchant] = useState({
    name: "",
    price: "",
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
  const selectedMerchantData = selectedMerchantId ? getMerchantStock(selectedMerchantId, selectedPrice || undefined) : null;
  const selectedMerchant = merchants.find(m => m.id === selectedMerchantId);
  
  const filteredOperations = useMemo(() => {
    if (!selectedMerchantId || !selectedPrice) return [];
    return operations.filter(op => 
      op.merchantId === selectedMerchantId && 
      op.sellPrice === selectedPrice
    );
  }, [selectedMerchantId, selectedPrice, operations]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMerchant(newMerchant.name, Number(newMerchant.price), newMerchant.initialStock);
    setNewMerchant({
      name: "",
      price: "",
      initialStock: { "8": 0, "12": 0, "14": 0, "16": 0 },
    });
    setActiveTab("general");
  };

  const generatePDF = () => {
    if (!selectedMerchantId || !selectedPrice || !selectedMerchant) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    doc.setFontSize(18);
    doc.text("Merchant Statement", 105, 20, { align: "center" });
    
    doc.setFontSize(12);
    doc.text(`Merchant: ${selectedMerchant.name}`, 20, 40);
    doc.text(`Price Tier: ${selectedPrice}`, 20, 50);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 60);

    const tableData = filteredOperations.map(op => [
      op.id,
      op.date,
      op.driverName,
      `Bundle ${op.bundleType}`,
      op.quantity,
      op.sellPrice,
      (op.quantity * op.sellPrice).toLocaleString()
    ]);

    autoTable(doc, {
      startY: 70,
      head: [['ID', 'Date', 'Driver', 'Type', 'Qty', 'Price', 'Total']],
      body: tableData,
      theme: 'grid',
    });

    const finalY = (doc as any).lastAutoTable.finalY || 70;
    doc.text(`Total Qty: ${filteredOperations.reduce((sum, op) => sum + op.quantity, 0)}`, 20, finalY + 10);
    
    doc.save("merchant_statement.pdf");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2 rounded-lg">
              <Factory className="h-6 w-6" />
            </div>
            مخزون التجار
          </h1>
          <p className="text-slate-500 mt-1 font-medium">متابعة الموردين والكميات المستلمة</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100 inline-flex mb-6 w-full md:w-auto">
          <TabsList className="grid w-full grid-cols-3 h-auto bg-transparent gap-2 p-0">
            <TabsTrigger 
              value="general" 
              className="px-6 py-3 rounded-xl data-[state=active]:bg-slate-900 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold text-slate-600"
            >
              عرض عام
            </TabsTrigger>
            <TabsTrigger 
              value="special" 
              className="px-6 py-3 rounded-xl data-[state=active]:bg-slate-900 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold text-slate-600"
            >
              عرض خاص
            </TabsTrigger>
            <TabsTrigger 
              value="add" 
              className="px-6 py-3 rounded-xl data-[state=active]:bg-slate-900 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold text-slate-600"
            >
              إضافة تاجر
            </TabsTrigger>
          </TabsList>
        </div>

        {/* GENERAL TAB */}
        <TabsContent value="general">
          <div className="bg-white rounded-3xl shadow-lg shadow-emerald-900/5 border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-5 font-bold text-sm uppercase tracking-wider">اسم التاجر</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider bg-slate-800">أبو 8</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider">أبو 12</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider bg-slate-800">أبو 14</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider">أبو 16</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider bg-emerald-600">الإجمالي الكلي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {generalData.map((merchant, idx) => (
                    <tr key={merchant.id} className={cn("hover:bg-emerald-50/50 transition-colors", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                      <td className="p-5 font-bold text-slate-700">{merchant.name}</td>
                      <td className="p-5 text-center font-mono font-medium text-slate-600 bg-slate-50/30">{formatNumber(merchant.stock.remaining["8"])}</td>
                      <td className="p-5 text-center font-mono font-medium text-slate-600">{formatNumber(merchant.stock.remaining["12"])}</td>
                      <td className="p-5 text-center font-mono font-medium text-slate-600 bg-slate-50/30">{formatNumber(merchant.stock.remaining["14"])}</td>
                      <td className="p-5 text-center font-mono font-medium text-slate-600">{formatNumber(merchant.stock.remaining["16"])}</td>
                      <td className="p-5 text-center font-bold font-mono text-emerald-700 bg-emerald-50/30">{formatNumber(merchant.stock.totalRemaining)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900 text-white font-bold text-lg shadow-inner">
                    <td className="p-5">الإجمالي النهائي</td>
                    <td className="p-5 text-center font-mono text-slate-300">{formatNumber(grandTotals["8"])}</td>
                    <td className="p-5 text-center font-mono text-slate-300">{formatNumber(grandTotals["12"])}</td>
                    <td className="p-5 text-center font-mono text-slate-300">{formatNumber(grandTotals["14"])}</td>
                    <td className="p-5 text-center font-mono text-slate-300">{formatNumber(grandTotals["16"])}</td>
                    <td className="p-5 text-center font-mono bg-emerald-600">{formatNumber(grandTotals.total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* SPECIAL TAB */}
        <TabsContent value="special" className="space-y-8">
          {/* Step 1: Select Merchant */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="bg-slate-100 p-2 rounded-lg"><Factory className="w-5 h-5 text-slate-600" /></div>
              <h3 className="text-lg font-bold text-slate-800">1. اختر التاجر</h3>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {merchants.map(m => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedMerchantId(m.id);
                    setSelectedPrice(null);
                  }}
                  className={cn(
                    "p-4 rounded-xl border-2 text-center transition-all duration-200 font-bold",
                    selectedMerchantId === m.id 
                      ? "bg-emerald-900 text-white border-emerald-900 shadow-xl scale-105" 
                      : "bg-white text-slate-600 border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {selectedMerchantId && selectedMerchantData && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Step 2: Prices */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-100 p-2 rounded-lg"><Wallet className="w-5 h-5 text-emerald-600" /></div>
                    <h3 className="text-lg font-bold text-slate-800">2. اختر السعر</h3>
                  </div>
                  <div className="text-sm bg-slate-900 text-white px-4 py-2 rounded-full shadow-lg">
                    الرصيد الكلي: <span className="font-bold font-mono text-emerald-400 text-lg">{formatNumber(selectedMerchantData.totalRemaining)}</span>
                  </div>
                </div>
                
                <div className="flex gap-4 flex-wrap">
                  {selectedMerchant?.tiers.map(tier => (
                    <button
                      key={tier.priceLabel}
                      onClick={() => setSelectedPrice(tier.priceLabel)}
                      className={cn(
                        "px-8 py-4 rounded-xl border-2 text-xl font-bold font-mono transition-all duration-200 shadow-sm",
                        selectedPrice === tier.priceLabel
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-emerald-200 shadow-xl scale-105"
                          : "bg-white text-slate-600 border-slate-100 hover:border-emerald-200 hover:text-emerald-700"
                      )}
                    >
                      {formatNumber(tier.priceLabel)}
                    </button>
                  ))}
                </div>
              </div>

              {selectedPrice && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  {/* Step 3: Fixed Table */}
                  <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
                     <div className="bg-slate-50 px-8 py-4 border-b border-slate-100 font-bold text-slate-700 flex items-center gap-2">
                       <ArrowDown className="w-4 h-4" /> ملخص الرصيد للسعر المحدد
                     </div>
                     <table className="w-full text-center">
                       <thead className="bg-slate-50/50 text-xs text-slate-400 uppercase tracking-wider">
                         <tr>
                           <th className="p-4">الحالة</th>
                           <th className="p-4">أبو 8</th>
                           <th className="p-4">أبو 12</th>
                           <th className="p-4">أبو 14</th>
                           <th className="p-4">أبو 16</th>
                           <th className="p-4 bg-slate-100">الإجمالي</th>
                         </tr>
                       </thead>
                       <tbody className="font-mono text-lg">
                         <tr className="border-b border-slate-50">
                           <td className="p-6 font-sans font-bold text-slate-500">الأصل</td>
                           <td className="p-6 text-slate-600">{formatNumber(selectedMerchantData.original["8"])}</td>
                           <td className="p-6 text-slate-600">{formatNumber(selectedMerchantData.original["12"])}</td>
                           <td className="p-6 text-slate-600">{formatNumber(selectedMerchantData.original["14"])}</td>
                           <td className="p-6 text-slate-600">{formatNumber(selectedMerchantData.original["16"])}</td>
                           <td className="p-6 bg-slate-50 font-bold text-slate-800">{formatNumber(selectedMerchantData.totalOriginal)}</td>
                         </tr>
                         <tr>
                           <td className="p-6 font-sans font-bold text-emerald-600 bg-emerald-50/10">المتبقي</td>
                           <td className="p-6 text-emerald-600 bg-emerald-50/10 font-bold">{formatNumber(selectedMerchantData.remaining["8"])}</td>
                           <td className="p-6 text-emerald-600 bg-emerald-50/10 font-bold">{formatNumber(selectedMerchantData.remaining["12"])}</td>
                           <td className="p-6 text-emerald-600 bg-emerald-50/10 font-bold">{formatNumber(selectedMerchantData.remaining["14"])}</td>
                           <td className="p-6 text-emerald-600 bg-emerald-50/10 font-bold">{formatNumber(selectedMerchantData.remaining["16"])}</td>
                           <td className="p-6 bg-emerald-600 text-white font-bold shadow-lg transform scale-105 rounded-lg">{formatNumber(selectedMerchantData.totalRemaining)}</td>
                         </tr>
                       </tbody>
                     </table>
                  </div>

                  {/* Step 4: Operations Details */}
                  <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
                    <div className="bg-slate-50 px-8 py-5 border-b border-slate-100 font-bold text-slate-700 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-slate-400" />
                        <span>تفاصيل العمليات (سعر {selectedPrice})</span>
                      </div>
                      <div className="flex items-center gap-3">
                         <button 
                          onClick={generatePDF}
                          className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors"
                        >
                          <FileText className="w-4 h-4" />
                          تصدير كشف حساب (PDF)
                        </button>
                        <span className="text-xs font-bold bg-white border border-slate-200 px-3 py-1 rounded-full text-slate-500">
                          {filteredOperations.length} عملية
                        </span>
                      </div>
                    </div>
                    {filteredOperations.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-right text-sm">
                          <thead className="bg-slate-50/50 text-slate-500 border-b border-slate-100">
                            <tr>
                              <th className="p-4 font-bold">رقم العملية</th>
                              <th className="p-4 font-bold">التاريخ</th>
                              <th className="p-4 font-bold">السائق / رقم</th>
                              <th className="p-4 font-bold">المشتري (العميل)</th>
                              <th className="p-4 font-bold">النوع</th>
                              <th className="p-4 font-bold">الكمية</th>
                              <th className="p-4 font-bold">السعر</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {filteredOperations.map(op => {
                              const customerName = customers.find(c => c.id === op.customerId)?.name || `عميل #${op.customerId}`;
                              return (
                                <tr key={op.id} className="hover:bg-emerald-50/30 transition-colors">
                                  <td className="p-4 font-mono font-bold text-slate-700">#{op.id}</td>
                                  <td className="p-4 font-mono text-slate-500">{op.date}</td>
                                  <td className="p-4">
                                    <div className="font-bold text-slate-700">{op.driverName}</div>
                                    <div className="text-xs text-slate-400 font-mono mt-0.5">{op.driverNumber}</div>
                                  </td>
                                  <td className="p-4 text-slate-600">
                                    {customerName}
                                  </td>
                                  <td className="p-4">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                      أبو {op.bundleType}
                                    </span>
                                  </td>
                                  <td className="p-4 font-mono font-bold text-lg text-slate-800">{formatNumber(op.quantity)}</td>
                                  <td className="p-4 font-mono font-bold text-emerald-600 bg-emerald-50/50 rounded-lg">{formatNumber(op.sellPrice)}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-12 text-center flex flex-col items-center gap-4">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                          <Search className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="text-slate-500 font-medium">لا توجد عمليات مسجلة بهذا السعر</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </TabsContent>

        {/* ADD TAB */}
        <TabsContent value="add" className="mt-6">
          <div className="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
             <div className="bg-emerald-800 p-8 text-white">
               <h2 className="text-2xl font-black mb-2 flex items-center gap-3">
                 <div className="bg-white/10 p-2 rounded-lg"><Plus className="w-6 h-6" /></div>
                 إضافة تاجر / سعر جديد
               </h2>
               <p className="text-emerald-200">إذا كان الاسم موجوداً مسبقاً، سيتم إضافة السعر الجديد للحساب الموجود.</p>
             </div>
             
             <form onSubmit={handleAddSubmit} className="p-8 space-y-8">
               <div className="space-y-3">
                 <label className="text-sm font-bold text-slate-700">اسم التاجر</label>
                 <input
                   required
                   className="w-full p-4 rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 focus:bg-white transition-all font-bold"
                   value={newMerchant.name}
                   onChange={e => setNewMerchant({...newMerchant, name: e.target.value})}
                   placeholder="اسم التاجر أو المورد"
                 />
               </div>
               
               <div className="space-y-3">
                   <label className="text-sm font-bold text-slate-700">سعر التعامل (الكلفة)</label>
                   <input
                     required
                     type="number"
                     className="w-full p-4 rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all font-bold font-mono"
                     value={newMerchant.price}
                     onChange={e => setNewMerchant({...newMerchant, price: e.target.value})}
                     placeholder="مثال: 8000"
                   />
                 </div>

               <div className="space-y-5">
                 <label className="block text-sm font-bold text-slate-700 flex items-center gap-2">
                   <div className="w-1 h-4 bg-emerald-500 rounded-full"></div>
                   أصل البضاعة (الرصيد الافتتاحي لهذا السعر)
                 </label>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   {BUNDLE_SIZES.map(size => (
                     <div key={size} className="space-y-2 text-center group">
                       <label className="text-xs font-bold text-slate-400 block group-hover:text-emerald-500 transition-colors">أبو {size}</label>
                       <input
                         type="number"
                         min="0"
                         className="w-full p-3 text-center rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-emerald-100 focus:border-emerald-500 focus:bg-white font-mono font-bold text-lg transition-all"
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

               <div className="pt-6 border-t border-slate-100">
                 <button 
                   type="submit"
                   className="w-full bg-emerald-800 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-xl shadow-emerald-900/10 hover:shadow-emerald-600/20 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                 >
                   <Plus className="w-5 h-5" />
                   حفظ البيانات
                 </button>
               </div>
             </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
