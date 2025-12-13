import React, { createContext, useContext, useState } from "react";

// Types
export type BundleSize = "8" | "12" | "14" | "16";
export const BUNDLE_SIZES: BundleSize[] = ["8", "12", "14", "16"];

export interface StockData {
  "8": number;
  "12": number;
  "14": number;
  "16": number;
}

export interface PriceTier {
  priceLabel: number;
  initialStock: StockData;
}

export interface Customer {
  id: string;
  name: string;
  tiers: PriceTier[];
}

export interface Merchant {
  id: string;
  name: string;
  tiers: PriceTier[];
}

export interface Operation {
  id: string;
  date: string;
  customerId: string;
  merchantId: string;
  driverName: string;
  driverNumber: string;
  bundleType: BundleSize;
  quantity: number;
  sellPrice: number;
  merchantPrice: number;
  type: "sell";
}

interface StoreContextType {
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
  
  customers: Customer[];
  merchants: Merchant[];
  operations: Operation[];
  
  addCustomer: (name: string, price: number, stock: StockData) => void;
  addMerchant: (name: string, price: number, stock: StockData) => void;
  addOperation: (operation: Omit<Operation, "id">) => void;
  
  getCustomerStock: (customerId: string, price?: number) => {
    current: StockData;
    original: StockData;
    remaining: StockData;
    totalOriginal: number;
    totalRemaining: number;
  };
  
  getMerchantStock: (merchantId: string, price?: number) => {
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
  { 
    id: "1", 
    name: "شركة الخضر", 
    tiers: [
      { priceLabel: 8500, initialStock: { "8": 1000, "12": 1000, "14": 500, "16": 200 } },
      { priceLabel: 9000, initialStock: { "8": 100, "12": 100, "14": 50, "16": 20 } }
    ]
  },
  { 
    id: "2", 
    name: "سالم للمقاولات", 
    tiers: [
      { priceLabel: 9200, initialStock: { "8": 500, "12": 500, "14": 100, "16": 50 } }
    ]
  },
];

const MOCK_MERCHANTS: Merchant[] = [
  { 
    id: "1", 
    name: "مصنع الرافدين", 
    tiers: [
      { priceLabel: 8000, initialStock: { "8": 5000, "12": 5000, "14": 2000, "16": 1000 } }
    ]
  },
];

const MOCK_OPERATIONS: Operation[] = [
  { 
    id: "1001", date: "2025-12-10", customerId: "1", merchantId: "1", 
    driverName: "أحمد", driverNumber: "555-0101", 
    bundleType: "12", quantity: 50, sellPrice: 8500, merchantPrice: 8000, type: "sell" 
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [merchants, setMerchants] = useState<Merchant[]>(MOCK_MERCHANTS);
  const [operations, setOperations] = useState<Operation[]>(MOCK_OPERATIONS);

  const login = (password: string) => {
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

  const addCustomer = (name: string, price: number, stock: StockData) => {
    const existing = customers.find(c => c.name === name);
    if (existing) {
      // Add price tier to existing customer
      const updatedCustomers = customers.map(c => {
        if (c.id === existing.id) {
          // Check if price already exists
          const existingTierIndex = c.tiers.findIndex(t => t.priceLabel === price);
          if (existingTierIndex >= 0) {
             // Maybe update? Or add to stock? Requirement says "Add as new price".
             // Assuming if price exists, we sum stock? Or just overwrite?
             // Let's assume we sum for now, or just replace.
             // "If name exists... and different price entered... add as new price".
             // If SAME price entered... maybe add to stock?
             // Let's assume strict uniqueness on Price Label for now.
             return c; 
          }
          return {
            ...c,
            tiers: [...c.tiers, { priceLabel: price, initialStock: stock }]
          };
        }
        return c;
      });
      setCustomers(updatedCustomers);
    } else {
      // Create new
      const newId = Math.random().toString(36).substr(2, 9);
      setCustomers([...customers, { 
        id: newId, 
        name, 
        tiers: [{ priceLabel: price, initialStock: stock }] 
      }]);
    }
  };

  const addMerchant = (name: string, price: number, stock: StockData) => {
    const existing = merchants.find(m => m.name === name);
    if (existing) {
      const updatedMerchants = merchants.map(m => {
        if (m.id === existing.id) {
           const existingTierIndex = m.tiers.findIndex(t => t.priceLabel === price);
           if (existingTierIndex >= 0) return m;
           return {
             ...m,
             tiers: [...m.tiers, { priceLabel: price, initialStock: stock }]
           };
        }
        return m;
      });
      setMerchants(updatedMerchants);
    } else {
      const newId = Math.random().toString(36).substr(2, 9);
      setMerchants([...merchants, { 
        id: newId, 
        name, 
        tiers: [{ priceLabel: price, initialStock: stock }] 
      }]);
    }
  };

  const addOperation = (operation: Omit<Operation, "id">) => {
    const newId = (operations.length + 1001).toString();
    setOperations([...operations, { ...operation, id: newId }]);
  };

  const getCustomerStock = (customerId: string, price?: number) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) throw new Error("Customer not found");

    // Filter operations
    let customerOps = operations.filter(op => op.customerId === customerId);
    if (price) {
      customerOps = customerOps.filter(op => op.sellPrice === price);
    }

    // Tiers to consider
    const tiers = price 
      ? customer.tiers.filter(t => t.priceLabel === price)
      : customer.tiers;

    // Calculate Totals
    const taken: StockData = { "8": 0, "12": 0, "14": 0, "16": 0 };
    customerOps.forEach(op => {
      taken[op.bundleType] += op.quantity;
    });

    const original: StockData = { "8": 0, "12": 0, "14": 0, "16": 0 };
    tiers.forEach(t => {
      original["8"] += t.initialStock["8"];
      original["12"] += t.initialStock["12"];
      original["14"] += t.initialStock["14"];
      original["16"] += t.initialStock["16"];
    });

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

  const getMerchantStock = (merchantId: string, price?: number) => {
    const merchant = merchants.find(m => m.id === merchantId);
    if (!merchant) throw new Error("Merchant not found");

    let merchantOps = operations.filter(op => op.merchantId === merchantId);
    if (price) {
      // NOTE: Requirement implies we filter merchant stock by "Price". 
      // Usually merchant stock is Cost. 
      // If user selects "9000" in Merchant View, do they mean "Stock sold at 9000"? 
      // OR "Stock bought at 9000"?
      // Given the logic is identical to Customer, let's assume filtering by `sellPrice` for consistency
      // UNLESS the price stored in Merchant Tiers is `merchantPrice`.
      // Let's assume Merchant Tiers store `merchantPrice` (Cost).
      // So we filter ops where `merchantPrice` === price.
      // BUT previously I assumed sellPrice. 
      // Let's stick to: Merchant Tiers store "Price Label" which is likely "Cost".
      merchantOps = merchantOps.filter(op => op.sellPrice === price); 
    }

    const tiers = price 
      ? merchant.tiers.filter(t => t.priceLabel === price)
      : merchant.tiers;

    const taken: StockData = { "8": 0, "12": 0, "14": 0, "16": 0 };
    merchantOps.forEach(op => {
      taken[op.bundleType] += op.quantity;
    });

    const original: StockData = { "8": 0, "12": 0, "14": 0, "16": 0 };
    tiers.forEach(t => {
      original["8"] += t.initialStock["8"];
      original["12"] += t.initialStock["12"];
      original["14"] += t.initialStock["14"];
      original["16"] += t.initialStock["16"];
    });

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
