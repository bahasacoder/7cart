"use client";

import { createContext, useContext } from "react";
import { type Dispatch, type SetStateAction } from "react";
import type { Product } from "@/types/product";

export type DashboardContextValue = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedSellerId: string | null;
  setSelectedSellerId: (sellerId: string | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  products: Product[] | undefined;
  // setProducts: (products: Product[]) => void;
  setProducts: Dispatch<SetStateAction<Product[] | undefined>>;
  githubConfig: {
    token: string;
    owner: string;
    repo: string;
    path: string;
    branch: string;
  };
  notice: string;
  setNotice: (msg: string) => void;
};

export const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboard must be used inside DashboardLayout");
  }
  return ctx;
}
