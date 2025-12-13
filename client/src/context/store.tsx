import React, { createContext, useContext, useState, useEffect } from "react";

// Types
export type BundleSize = "8" | "12" | "14" | "16";
export const BUNDLE_SIZES: BundleSize[] = ["8", "12", "14", "16"];

export interface StockData {
  "8": number;
  "12": number;
  "14": number;
  "16": number;
}

export interface Customer {
  id: string;
  name: string;
  sellPriceLabel: string; // "سعر البيع" generic label or specific? Requirement says "Address of Price"
  initialStock: StockData; // "Original Goods"
}

export interface Merchant {
  id: string;
  name: string;
  initialStock: StockData;
}

export interface Operation {
  id: string;
  date: string; // YYYY-MM-DD
  customerId: string;
  merchantId: string;
  driverName: string;
  driverNumber: string; // Can be part of driver name or separate
  bundleType: BundleSize;
  quantity: number;
  sellPrice: number;
  merchantPrice: number;
  type: "sell"; // For now only sell operations are described
}

interface StoreContextType {
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
  
  customers: Customer[];
  merchants: Merchant[];
  operations: Operation[];
  
  addCustomer: (customer: Omit<Customer, "id">) => void;
  addMerchant: (merchant: Omit<Merchant, "id">) => void;
  addOperation: (operation: Omit<Operation, "id">) => void;
  
  getCustomerStock: (customerId: string) => {
    current: StockData;
    original: StockData;
    remaining: StockData;
    totalOriginal: number;
    totalRemaining: number;
  };
  
  getMerchantStock: (merchantId: string) => {
    current: StockData;
    original: StockData;
    remaining: StockData;
    totalOriginal: number;
    totalRemaining: number;
  };

  isAdminMode: boolean;
  enableAdminMode: (password: string) => boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// Mock Data
const MOCK_CUSTOMERS: Customer[] = [
  { id: "1", name: "شركة الخضر", sellPriceLabel: "سعر جملة", initialStock: { "8": 1000, "12": 1000, "14": 500, "16": 200 } },
  { id: "2", name: "سالم للمقاولات", sellPriceLabel: "سعر خاص", initialStock: { "8": 500, "12": 500, "14": 100, "16": 50 } },
  { id: "3", name: "علي التجارية", sellPriceLabel: "نقدي", initialStock: { "8": 2000, "12": 2000, "14": 1000, "16": 1000 } },
];

const MOCK_MERCHANTS: Merchant[] = [
  { id: "1", name: "مصنع الرافدين", initialStock: { "8": 5000, "12": 5000, "14": 2000, "16": 1000 } },
  { id: "2", name: "مخازن الجنوب", initialStock: { "8": 3000, "12": 3000, "14": 1000, "16": 500 } },
];

const MOCK_OPERATIONS: Operation[] = [
  { 
    id: "1001", date: "2025-12-10", customerId: "1", merchantId: "1", 
    driverName: "أحمد", driverNumber: "555-0101", 
    bundleType: "12", quantity: 50, sellPrice: 9000, merchantPrice: 8500, type: "sell" 
  },
  { 
    id: "1002", date: "2025-12-11", customerId: "1", merchantId: "2", 
    driverName: "خالد", driverNumber: "555-0102", 
    bundleType: "8", quantity: 100, sellPrice: 8500, merchantPrice: 8000, type: "sell" 
  },
  { 
    id: "1003", date: "2025-12-12", customerId: "2", merchantId: "1", 
    driverName: "سامي", driverNumber: "555-0103", 
    bundleType: "16", quantity: 20, sellPrice: 9200, merchantPrice: 8800, type: "sell" 
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false); // For edit mode
  
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [merchants, setMerchants] = useState<Merchant[]>(MOCK_MERCHANTS);
  const [operations, setOperations] = useState<Operation[]>(MOCK_OPERATIONS);

  const login = (password: string) => {
    // Mock password check - in real app this would be secure
    if (password === "1234") {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setIsAdminMode(false);
  };
  
  const enableAdminMode = (password: string) => {
    if (password === "admin") {
      setIsAdminMode(true);
      return true;
    }
    return false;
  };

  const addCustomer = (customer: Omit<Customer, "id">) => {
    const newId = Math.random().toString(36).substr(2, 9);
    setCustomers([...customers, { ...customer, id: newId }]);
  };

  const addMerchant = (merchant: Omit<Merchant, "id">) => {
    const newId = Math.random().toString(36).substr(2, 9);
    setMerchants([...merchants, { ...merchant, id: newId }]);
  };

  const addOperation = (operation: Omit<Operation, "id">) => {
    const newId = (operations.length + 1001).toString();
    setOperations([...operations, { ...operation, id: newId }]);
  };

  // Calculate stock logic
  // "General" View: Name | 8 | 12 | 14 | 16 | Total
  // This usually implies "Current Stock" or "Total Taken"?
  // Based on "Special" view having "Original" and "Remaining", 
  // "General" likely shows "Remaining" (what is available) or "Total Taken" (what they took).
  // Given it's "Customer Stock", and we "Deduct from Customer", it implies we are tracking a dwindling resource (Quota).
  // So General View = Remaining Stock.
  
  const getCustomerStock = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) throw new Error("Customer not found");

    const customerOps = operations.filter(op => op.customerId === customerId);
    
    // Calculate total taken per size
    const taken: StockData = { "8": 0, "12": 0, "14": 0, "16": 0 };
    customerOps.forEach(op => {
      taken[op.bundleType] += op.quantity;
    });

    const original = customer.initialStock;
    const remaining: StockData = {
      "8": original["8"] - taken["8"],
      "12": original["12"] - taken["12"],
      "14": original["14"] - taken["14"],
      "16": original["16"] - taken["16"],
    };

    const totalOriginal = original["8"] + original["12"] + original["14"] + original["16"];
    const totalRemaining = remaining["8"] + remaining["12"] + remaining["14"] + remaining["16"];

    return { current: taken, original, remaining, totalOriginal, totalRemaining };
  };

  const getMerchantStock = (merchantId: string) => {
    const merchant = merchants.find(m => m.id === merchantId);
    if (!merchant) throw new Error("Merchant not found");

    const merchantOps = operations.filter(op => op.merchantId === merchantId);
    
    // Calculate total taken from merchant per size
    const taken: StockData = { "8": 0, "12": 0, "14": 0, "16": 0 };
    merchantOps.forEach(op => {
      taken[op.bundleType] += op.quantity;
    });

    const original = merchant.initialStock;
    const remaining: StockData = {
      "8": original["8"] - taken["8"],
      "12": original["12"] - taken["12"],
      "14": original["14"] - taken["14"],
      "16": original["16"] - taken["16"],
    };

    const totalOriginal = original["8"] + original["12"] + original["14"] + original["16"];
    const totalRemaining = remaining["8"] + remaining["12"] + remaining["14"] + remaining["16"];

    return { current: taken, original, remaining, totalOriginal, totalRemaining };
  };

  return (
    <StoreContext.Provider value={{
      isAuthenticated, login, logout,
      customers, merchants, operations,
      addCustomer, addMerchant, addOperation,
      getCustomerStock, getMerchantStock,
      isAdminMode, enableAdminMode
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within a StoreProvider");
  return context;
}
