import React, { useState, useMemo } from "react";
import { useStore, BUNDLE_SIZES, type BundleSize } from "@/context/store";
import { formatNumber, cn } from "@/lib/utils";
import { Plus, Factory, Search, Filter, ArrowDown, Wallet, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function MerchantStock() {
  const { merchants, getMerchantStock, addMerchant, operations } = useStore();
  const [activeTab, setActiveTab] = useState<"general" | "special" | "add">("general");

  // State for Special View
  const [selectedMerchantId, setSelectedMerchantId] = useState<string>("");
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);

  // Add Form
  const [newMerchant, setNewMerchant] = useState({
    name: "",
    price: "",
    initialStock: { "8": 0, "12": 0, "14": 0, "16": 0 } as Record<BundleSize, number>,
  });

  const generalData = useMemo(() => {
    return merchants.map(m => ({ ...m, stock: getMerchantStock(m.id) }));
  }, [merchants, getMerchantStock]);

  const selectedMerchantData = selectedMerchantId ? getMerchantStock(selectedMerchantId, selectedPrice || undefined) : null;
  const selectedMerchant = merchants.find(m => m.id === selectedMerchantId);

  const filteredOperations = useMemo(() => {
    if (!selectedMerchantId || !selectedPrice) return [];
    return operations.filter(op => op.merchantId === selectedMerchantId && op.sellPrice === selectedPrice);
  }, [selectedMerchantId, selectedPrice, operations]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMerchant(newMerchant.name, Number(newMerchant.price), newMerchant.initialStock);
    setNewMerchant({ name: "", price: "", initialStock: { "8": 0, "12": 0, "14": 0, "16": 0 } });
    setActiveTab("general");
  };

  const generatePDF = () => {
    if (!selectedMerchantId || !selectedPrice || !selectedMerchant) return;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    doc.setFontSize(18);
    doc.text("Merchant Statement", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Merchant: ${selectedMerchant.name}`, 20, 40);
    doc.text(`Price Tier: ${selectedPrice}`, 20, 50);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 60);

    const tableData = filteredOperations.map(op => [
      op.id, op.date, op.driverName, `Bundle ${op.bundleType}`, op.quantity, op.sellPrice, (op.quantity * op.sellPrice).toLocaleString()
    ]);

    autoTable(doc, {
      startY: 70, head: [['ID', 'Date', 'Driver', 'Type', 'Qty', 'Price', 'Total']], body: tableData, theme: 'grid',
    });
    const finalY = (doc as any).lastAutoTable.finalY || 70;
    doc.text(`Total Qty: ${filteredOperations.reduce((sum, op) => sum + op.quantity, 0)}`, 20, finalY + 10);
    doc.save("statement.pdf");
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Mobile Tabs */}
      <div className="flex p-1 bg-gray-100 rounded-xl mb-4 sticky top-[60px] z-30 shadow-sm mx-[-16px] px-4 overflow-x-auto">
        {(["general", "special", "add"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-2.5 px-4 rounded-lg text-sm font-bold transition-all whitespace-nowrap",
              activeTab === tab 
                ? "bg-white text-emerald-600 shadow-sm" 
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            {tab === "general" && "عام"}
            {tab === "special" && "تفصيلي"}
            {tab === "add" && "إضافة"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "general" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {generalData.map((merchant) => (
              <div key={merchant.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4 border-b border-gray-100 pb-3">
                  <h3 className="font-bold text-lg text-gray-800">{merchant.name}</h3>
                  <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold">
                    {formatNumber(merchant.stock.totalRemaining)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {BUNDLE_SIZES.map(size => (
                    <div key={size} className="bg-gray-50 rounded-lg p-2">
                      <div className="text-[10px] text-gray-400 font-bold mb-1">أبو {size}</div>
                      <div className="font-mono font-bold text-gray-700 text-sm">
                        {formatNumber(merchant.stock.remaining[size])}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {activeTab === "special" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {/* Step 1: Merchant Select */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
              <label className="text-sm font-bold text-gray-500 mb-3 block">1. اختر التاجر</label>
              <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                {merchants.map(m => (
                  <button
                    key={m.id}
                    onClick={() => { setSelectedMerchantId(m.id); setSelectedPrice(null); }}
                    className={cn(
                      "flex-shrink-0 px-4 py-3 rounded-xl border-2 font-bold text-sm transition-all",
                      selectedMerchantId === m.id 
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-lg" 
                        : "bg-white text-gray-600 border-gray-100"
                    )}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            {selectedMerchantId && (
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <label className="text-sm font-bold text-gray-500 mb-3 block">2. اختر السعر</label>
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {selectedMerchant?.tiers.map(tier => (
                    <button
                      key={tier.priceLabel}
                      onClick={() => setSelectedPrice(tier.priceLabel)}
                      className={cn(
                        "flex-shrink-0 px-6 py-3 rounded-xl border-2 font-mono font-bold text-sm transition-all",
                        selectedPrice === tier.priceLabel
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-lg"
                          : "bg-white text-gray-600 border-gray-100"
                      )}
                    >
                      {formatNumber(tier.priceLabel)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedPrice && selectedMerchantData && (
              <>
                {/* Summary Card */}
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white shadow-lg">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-slate-400 font-bold">الملخص (سعر {selectedPrice})</span>
                    <span className="text-2xl font-mono font-bold text-emerald-400">{formatNumber(selectedMerchantData.totalRemaining)}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {BUNDLE_SIZES.map(size => (
                       <div key={size} className="bg-white/10 rounded-lg p-2">
                         <div className="text-[10px] text-slate-400 font-bold">أبو {size}</div>
                         <div className="font-mono font-bold text-sm mt-1">{formatNumber(selectedMerchantData.remaining[size])}</div>
                       </div>
                    ))}
                  </div>
                </div>

                {/* Operations List */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <h3 className="font-bold text-gray-700">سجل العمليات</h3>
                    <button onClick={generatePDF} className="text-xs bg-red-50 text-red-500 px-3 py-1 rounded-full font-bold flex items-center gap-1">
                      <FileText className="w-3 h-3" /> PDF
                    </button>
                  </div>
                  
                  {filteredOperations.map(op => (
                    <div key={op.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs text-gray-400">#{op.id}</span>
                          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{op.date}</span>
                        </div>
                        <div className="font-bold text-gray-800">{op.driverName}</div>
                      </div>
                      <div className="text-left">
                        <div className="font-bold font-mono text-lg text-slate-800">{op.quantity}</div>
                        <div className="text-[10px] text-gray-500 font-bold bg-gray-100 px-2 py-0.5 rounded-full inline-block">أبو {op.bundleType}</div>
                      </div>
                    </div>
                  ))}
                  {filteredOperations.length === 0 && (
                    <div className="text-center py-8 text-gray-400 text-sm">لا توجد عمليات</div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        )}

        {activeTab === "add" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <form onSubmit={handleAddSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
               <div className="space-y-4">
                 <div>
                   <label className="block text-sm font-bold text-gray-700 mb-2">اسم التاجر</label>
                   <input required className="mobile-input" value={newMerchant.name} onChange={e => setNewMerchant({...newMerchant, name: e.target.value})} placeholder="الاسم" />
                 </div>
                 <div>
                   <label className="block text-sm font-bold text-gray-700 mb-2">سعر التعامل (الرقم)</label>
                   <input required type="number" className="mobile-input font-mono" value={newMerchant.price} onChange={e => setNewMerchant({...newMerchant, price: e.target.value})} placeholder="مثال: 8000" />
                 </div>
               </div>
               
               <div>
                 <label className="block text-sm font-bold text-gray-700 mb-3">الرصيد الافتتاحي</label>
                 <div className="grid grid-cols-2 gap-3">
                   {BUNDLE_SIZES.map(size => (
                     <div key={size}>
                       <label className="text-xs text-gray-500 font-bold mb-1 block">أبو {size}</label>
                       <input type="number" className="mobile-input text-center font-mono py-2" value={newMerchant.initialStock[size]} onChange={e => setNewMerchant({...newMerchant, initialStock: { ...newMerchant.initialStock, [size]: Number(e.target.value) }})} />
                     </div>
                   ))}
                 </div>
               </div>

               <button type="submit" className="mobile-button bg-emerald-600 text-white hover:bg-emerald-700">
                 <Plus className="w-5 h-5" /> حفظ التاجر
               </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
