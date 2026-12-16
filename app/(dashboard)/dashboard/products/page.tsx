"use client";

import { FormEvent, useState } from 'react';
import ProductTableEditor from "./ProductTableEditor"


const RECENT_ORDERS = [
  { id: "#ORD-4821", customer: "Rina Wulandari", amount: "$142.00", status: "Paid" },
  { id: "#ORD-4820", customer: "Budi Santoso", amount: "$89.50", status: "Pending" },
  { id: "#ORD-4819", customer: "Siti Rahma", amount: "$310.00", status: "Paid" },
  { id: "#ORD-4818", customer: "Andi Pratama", amount: "$64.00", status: "Paid" },
];

export default function AdminDashboardPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Products");
  const [searchQuery, setSearchQuery] = useState("");

  // GitHub JSON states
  const [token, setToken] = useState("");
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [path, setPath] = useState("data/databae.json");
  const [branch, setBranch] = useState("");
  const [busy, setBusy] = useState(false);

  const targetReady = Boolean(token.trim() && owner.trim() && repo.trim() && path.trim());

  async function handleLoad(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // your fetch logic
  }


  // const SidebarContent = (
    
  return (
   <>

          {/* Main Content */}
          <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 sm:p-6">
            {/* Page Title */}
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{activeTab}</h1>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Welcome back, Aigars. Summary of your workspace metrics today.
              </p>
            </div>

           
            {/* 4 KPI Cards */}
            <section>
              <ProductTableEditor />
            </section>
          </main>
      </>
  );
}
