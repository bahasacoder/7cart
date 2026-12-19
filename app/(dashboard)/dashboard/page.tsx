"use client";

import { useDashboard } from "./DashboardContext";
import ProductTableEditor from "./products/ProductTableEditor";
import ProductCatalog from "./products/ProductCatalog";
import OrdersView from "./orders/OrdersView";
import InvoicesView from "./invoices/InvoicesView"
import CustomersView from "./customers/CustomersView";
import SellersView from "./sellers/SellersView";
import CategoriesDashboardView from "./categories/CategoriesDashboardView"

const KPI_STATS = [
  { label: "Total Revenue", value: "Rp 48.295.000", delta: "+12.5%", positive: true },
  { label: "Active Customers", value: "2,847", delta: "+8.2%", positive: true },
  { label: "Total Orders", value: "1,432", delta: "-3.1%", positive: false },
  { label: "Total Products", value: "24", delta: "+4.0%", positive: true },
];

const RECENT_ORDERS = [
  { id: "#ORD-4821", customer: "Rina Wulandari", aamount: "Rp 142.000", status: "Paid" },
  { id: "#ORD-4820", customer: "Budi Santoso", amount: "Rp 89.500", status: "Pending" },
  { id: "#ORD-4819", customer: "Siti Rahma", amount: "Rp 310.000", status: "Paid" },
  { id: "#ORD-4818", customer: "Andi Pratama", amount: "Rp 64.000", status: "Paid" },
];

export default function DashboardPage() {
  const {
  activeTab,
  setActiveTab,
  selectedSellerId,
  setSelectedSellerId,
  products,
  setProducts,
  githubConfig,
} = useDashboard();


  switch (activeTab) {
    case "Products":
      return (
        <ProductTableEditor
          initialProducts={products}
          githubConfig={githubConfig}
          onProductsUpdated={setProducts}
        />
      );

    case "eCommerce":
      return (
        <ProductCatalog
          products={products}
          selectedSellerId={selectedSellerId}
          onClearSellerFilter={() => setSelectedSellerId(null)}
          onEditProduct={() => setActiveTab("Products")}
        />
      )
    case "Categories":
      return <CategoriesDashboardView />;

    case "Orders":
      return <OrdersView />;

    case "Invoices":
      return <InvoicesView />;

    case "Customers":
      return <CustomersView />;

    case "Sellers":
      return <SellersView />;


    case "Dashboard":
    default:
      return (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{activeTab}</h1>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Ringkasan performa toko dan manajemen database produk JSON.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("Products")}
                className="rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
              >
                Kelola Tabel Produk
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("eCommerce")}
                className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                Lihat Katalog
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {KPI_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
              >
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {stat.label}
                </p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold tracking-tight">{stat.value}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      stat.positive
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {stat.delta}
                  </span>
                </div>
              </div>
            ))}
          </section>
        </div>
      );
  }
}
