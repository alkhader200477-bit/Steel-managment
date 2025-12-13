import React, { useState, useMemo } from "react";
import { useStore, BUNDLE_SIZES, type BundleSize } from "@/context/store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatNumber, cn } from "@/lib/utils";
import { Plus, User, Search, Filter, ArrowDown, Wallet, FileText } from "lucide-react";
import { motion } from "framer-motion";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function CustomerStock() {
  const { customers, getCustomerStock, addCustomer, operations } = useStore();
  const [activeTab, setActiveTab] = useState("general");

  // State for Special View
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);

  // State for Add View
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    price: "",
    initialStock: { "8": 0, "12": 0, "14": 0, "16": 0 } as Record<BundleSize, number>,
  });

  // Calculate General View Data
  const generalData = useMemo(() => {
    return customers.map(c => {
      const stock = getCustomerStock(c.id);
      return {
        ...c,
        stock
      };
    });
  }, [customers, getCustomerStock]);

  const grandTotals = useMemo(() => {
    const totals = { "8": 0, "12": 0, "14": 0, "16": 0, total: 0 };
    generalData.forEach(c => {
      totals["8"] += c.stock.remaining["8"];
      totals["12"] += c.stock.remaining["12"];
      totals["14"] += c.stock.remaining["14"];
      totals["16"] += c.stock.remaining["16"];
      totals.total += c.stock.totalRemaining;
    });
    return totals;
  }, [generalData]);

  // Special View Logic
  const selectedCustomerData = selectedCustomerId ? getCustomerStock(selectedCustomerId, selectedPrice || undefined) : null;
  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  const filteredOperations = useMemo(() => {
    if (!selectedCustomerId || !selectedPrice) return [];
    return operations.filter(op => 
      op.customerId === selectedCustomerId && 
      op.sellPrice === selectedPrice
    );
  }, [selectedCustomerId, selectedPrice, operations]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomer(newCustomer.name, Number(newCustomer.price), newCustomer.initialStock);
    setNewCustomer({
      name: "",
      price: "",
      initialStock: { "8": 0, "12": 0, "14": 0, "16": 0 },
    });
    setActiveTab("general");
  };
  
  const generatePDF = () => {
    if (!selectedCustomerId || !selectedPrice || !selectedCustomer) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Add Arabic Font support would be ideal, but for basic ASCII mockups:
    // jsPDF doesn't support Arabic out of the box without custom fonts.
    // I'll stick to English labels for PDF content to ensure it renders, 
    // or use very basic transliteration if needed. 
    // Ideally, we'd load a base64 font. 
    // For this mockup, I'll use English headers to avoid squares.

    doc.setFontSize(18);
    doc.text("Account Statement", 105, 20, { align: "center" });
    
    doc.setFontSize(12);
    doc.text(`Customer: ${selectedCustomer.name}`, 20, 40);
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

    // Totals
    const finalY = (doc as any).lastAutoTable.finalY || 70;
    doc.text(`Total Qty: ${filteredOperations.reduce((sum, op) => sum + op.quantity, 0)}`, 20, finalY + 10);
    
    doc.save("statement.pdf");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <User className="h-6 w-6" />
            </div>
            مخزون العملاء
          </h1>
          <p className="text-slate-500 mt-1 font-medium">متابعة الأرصدة والديون والعمليات</p>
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
              إضافة عميل
            </TabsTrigger>
          </TabsList>
        </div>

        {/* GENERAL TAB */}
        <TabsContent value="general">
          <div className="bg-white rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-5 font-bold text-sm uppercase tracking-wider">اسم العميل</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider bg-slate-800">أبو 8</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider">أبو 12</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider bg-slate-800">أبو 14</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider">أبو 16</th>
                    <th className="p-5 font-bold text-sm text-center uppercase tracking-wider bg-blue-600">الإجمالي الكلي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {generalData.map((customer, idx) => (
                    <tr key={customer.id} className={cn("hover:bg-blue-50/50 transition-colors", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                      <td className="p-5 font-bold text-slate-700">{customer.name}</td>
                      <td className="p-5 text-center font-mono font-medium text-slate-600 bg-slate-50/30">{formatNumber(customer.stock.remaining["8"])}</td>
                      <td className="p-5 text-center font-mono font-medium text-slate-600">{formatNumber(customer.stock.remaining["12"])}</td>
                      <td className="p-5 text-center font-mono font-medium text-slate-600 bg-slate-50/30">{formatNumber(customer.stock.remaining["14"])}</td>
                      <td className="p-5 text-center font-mono font-medium text-slate-600">{formatNumber(customer.stock.remaining["16"])}</td>
                      <td className="p-5 text-center font-bold font-mono text-blue-700 bg-blue-50/30">{formatNumber(customer.stock.totalRemaining)}</td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900 text-white font-bold text-lg shadow-inner">
                    <td className="p-5">الإجمالي النهائي</td>
                    <td className="p-5 text-center font-mono text-slate-300">{formatNumber(grandTotals["8"])}</td>
                    <td className="p-5 text-center font-mono text-slate-300">{formatNumber(grandTotals["12"])}</td>
                    <td className="p-5 text-center font-mono text-slate-300">{formatNumber(grandTotals["14"])}</td>
                    <td className="p-5 text-center font-mono text-slate-300">{formatNumber(grandTotals["16"])}</td>
                    <td className="p-5 text-center font-mono bg-blue-600">{formatNumber(grandTotals.total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* SPECIAL TAB */}
        <TabsContent value="special" className="space-y-8">
          {/* Step 1: Select Customer */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="bg-slate-100 p-2 rounded-lg"><User className="w-5 h-5 text-slate-600" /></div>
              <h3 className="text-lg font-bold text-slate-800">1. اختر العميل</h3>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {customers.map(c => (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedCustomerId(c.id);
                    setSelectedPrice(null);
                  }}
                  className={cn(
                    "p-4 rounded-xl border-2 text-center transition-all duration-200 font-bold",
                    selectedCustomerId === c.id 
                      ? "bg-slate-800 text-white border-slate-800 shadow-xl scale-105" 
                      : "bg-white text-slate-600 border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          {selectedCustomerId && selectedCustomerData && (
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
                    الرصيد الكلي: <span className="font-bold font-mono text-emerald-400 text-lg">{formatNumber(selectedCustomerData.totalRemaining)}</span>
                  </div>
                </div>
                
                <div className="flex gap-4 flex-wrap">
                  {selectedCustomer?.tiers.map(tier => (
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
                           <td className="p-6 text-slate-600">{formatNumber(selectedCustomerData.original["8"])}</td>
                           <td className="p-6 text-slate-600">{formatNumber(selectedCustomerData.original["12"])}</td>
                           <td className="p-6 text-slate-600">{formatNumber(selectedCustomerData.original["14"])}</td>
                           <td className="p-6 text-slate-600">{formatNumber(selectedCustomerData.original["16"])}</td>
                           <td className="p-6 bg-slate-50 font-bold text-slate-800">{formatNumber(selectedCustomerData.totalOriginal)}</td>
                         </tr>
                         <tr>
                           <td className="p-6 font-sans font-bold text-blue-600 bg-blue-50/10">المتبقي</td>
                           <td className="p-6 text-blue-600 bg-blue-50/10 font-bold">{formatNumber(selectedCustomerData.remaining["8"])}</td>
                           <td className="p-6 text-blue-600 bg-blue-50/10 font-bold">{formatNumber(selectedCustomerData.remaining["12"])}</td>
                           <td className="p-6 text-blue-600 bg-blue-50/10 font-bold">{formatNumber(selectedCustomerData.remaining["14"])}</td>
                           <td className="p-6 text-blue-600 bg-blue-50/10 font-bold">{formatNumber(selectedCustomerData.remaining["16"])}</td>
                           <td className="p-6 bg-blue-600 text-white font-bold shadow-lg transform scale-105 rounded-lg">{formatNumber(selectedCustomerData.totalRemaining)}</td>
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
                              <th className="p-4 font-bold">التاجر</th>
                              <th className="p-4 font-bold">النوع</th>
                              <th className="p-4 font-bold">الكمية</th>
                              <th className="p-4 font-bold">السعر</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {filteredOperations.map(op => (
                              <tr key={op.id} className="hover:bg-blue-50/30 transition-colors">
                                <td className="p-4 font-mono font-bold text-slate-700">#{op.id}</td>
                                <td className="p-4 font-mono text-slate-500">{op.date}</td>
                                <td className="p-4">
                                  <div className="font-bold text-slate-700">{op.driverName}</div>
                                  <div className="text-xs text-slate-400 font-mono mt-0.5">{op.driverNumber}</div>
                                </td>
                                <td className="p-4 text-slate-600">
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">T</div>
                                    تاجر #{op.merchantId}
                                  </div>
                                </td>
                                <td className="p-4">
                                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                    أبو {op.bundleType}
                                  </span>
                                </td>
                                <td className="p-4 font-mono font-bold text-lg text-slate-800">{formatNumber(op.quantity)}</td>
                                <td className="p-4 font-mono font-bold text-emerald-600 bg-emerald-50/50 rounded-lg">{formatNumber(op.sellPrice)}</td>
                              </tr>
                            ))}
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
             <div className="bg-slate-900 p-8 text-white">
               <h2 className="text-2xl font-black mb-2 flex items-center gap-3">
                 <div className="bg-white/10 p-2 rounded-lg"><Plus className="w-6 h-6" /></div>
                 إضافة عميل / سعر جديد
               </h2>
               <p className="text-slate-400">إذا كان الاسم موجوداً مسبقاً، سيتم إضافة السعر الجديد للحساب الموجود.</p>
             </div>
             
             <form onSubmit={handleAddSubmit} className="p-8 space-y-8">
               <div className="grid gap-6 md:grid-cols-2">
                 <div className="space-y-3">
                   <label className="text-sm font-bold text-slate-700">اسم العميل</label>
                   <input
                     required
                     className="w-full p-4 rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all font-bold"
                     value={newCustomer.name}
                     onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                     placeholder="اسم الشركة أو العميل"
                   />
                 </div>
                 <div className="space-y-3">
                   <label className="text-sm font-bold text-slate-700">عنوان السعر (الرقم)</label>
                   <input
                     required
                     type="number"
                     className="w-full p-4 rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all font-bold font-mono"
                     value={newCustomer.price}
                     onChange={e => setNewCustomer({...newCustomer, price: e.target.value})}
                     placeholder="مثال: 8500"
                   />
                 </div>
               </div>

               <div className="space-y-5">
                 <label className="block text-sm font-bold text-slate-700 flex items-center gap-2">
                   <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
                   أصل البضاعة (الرصيد الافتتاحي لهذا السعر)
                 </label>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   {BUNDLE_SIZES.map(size => (
                     <div key={size} className="space-y-2 text-center group">
                       <label className="text-xs font-bold text-slate-400 block group-hover:text-blue-500 transition-colors">أبو {size}</label>
                       <input
                         type="number"
                         min="0"
                         className="w-full p-3 text-center rounded-xl border-2 border-slate-100 bg-slate-50 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white font-mono font-bold text-lg transition-all"
                         value={newCustomer.initialStock[size]}
                         onChange={e => setNewCustomer({
                           ...newCustomer, 
                           initialStock: { ...newCustomer.initialStock, [size]: Number(e.target.value) }
                         })}
                       />
                     </div>
                   ))}
                 </div>
               </div>

               <div className="pt-6 border-t border-slate-100">
                 <button 
                   type="submit"
                   className="w-full bg-slate-900 hover:bg-blue-600 text-white font-bold py-4 rounded-xl shadow-xl shadow-slate-900/10 hover:shadow-blue-600/20 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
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
