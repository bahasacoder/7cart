"use client";

import { useMemo, useState, type FormEvent } from "react";
import ordersData from "@/data/orders.json";
import { handleGitHubFileRequest } from "@/lib/githubFile";
import { useDashboard } from "@/app/(dashboard)/dashboard/DashboardContext";

export type OrderStatus =
  | "Pending"
  | "Processing"
  | "Shipped"
  | "Completed"
  | "Cancelled";

export type PaymentStatus = "Paid" | "Unpaid" | "Refunded";

export type OrderItem = {
  idProduct: string;
  idItem: string;
  productName: string;
  namaItem: string;
  image?: string;
  qty: number;
  hargaItem: number;
  hargaDiskon: number;
  finalPrice: number;
  subtotal: number;
};

export type ShippingCondition = {
  deliveryState: string;
  packageCondition: string;
  temperatureStatus: string;
  deliveredAt: string | null;
};

export type OrderShipping = {
  idDriver: string | null;
  driverName: string | null;
  driverPhone: string | null;
  courier: string;
  trackingNumber: string | null;
  shippingCost: number;
  condition: ShippingCondition;
  notes?: string;
};

export type Order = {
  idOrder: string;
  orderNumber: string;
  invoiceId: string | null;
  orderDate: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  customer: {
    idCustomer: string;
    name: string;
    phone: string;
    address: string;
  };
  idSeller: string;
  shipping: OrderShipping;
  items: OrderItem[];
  subtotalAmount: number;
  discountTotal: number;
  grandTotal: number;
};

const INITIAL_ORDERS: Order[] = Array.isArray(ordersData)
  ? (ordersData as Order[])
  : ((ordersData as { orders?: Order[] }).orders ?? []);

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function OrdersView({
  initialOrders,
  ordersPath = "data/orders.json",
}: {
  initialOrders?: Order[];
  ordersPath?: string;
}) {
  const { githubConfig } = useDashboard();

  const [orders, setOrders] = useState<Order[]>(
    initialOrders ?? INITIAL_ORDERS,
  );
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{
    text: string;
    kind: "success" | "error";
  } | null>(null);

  const stats = useMemo(() => {
    let totalRevenue = 0;
    let pendingCount = 0;
    let activeDeliveryCount = 0;
    let completedCount = 0;

    orders.forEach((ord) => {
      if (ord.paymentStatus === "Paid") {
        totalRevenue += Number(ord.grandTotal) || 0;
      }
      if (ord.status === "Pending" || ord.status === "Processing") {
        pendingCount += 1;
      }
      if (ord.status === "Shipped") {
        activeDeliveryCount += 1;
      }
      if (ord.status === "Completed") {
        completedCount += 1;
      }
    });

    return { totalRevenue, pendingCount, activeDeliveryCount, completedCount };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      const matchesStatus = statusFilter === "All" || ord.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ord.orderNumber.toLowerCase().includes(q) ||
        ord.idOrder.toLowerCase().includes(q) ||
        ord.customer.name.toLowerCase().includes(q) ||
        (ord.shipping.idDriver ?? "").toLowerCase().includes(q) ||
        (ord.shipping.driverName ?? "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, statusFilter, search]);

  async function handleSaveToGitHub(updatedOrders: Order[] = orders) {
    if (!githubConfig.token || !githubConfig.owner || !githubConfig.repo) {
      setNotice({
        text: "Isi Token, Owner, dan Repo di sidebar terlebih dahulu untuk menyimpan ke GitHub.",
        kind: "error",
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const content = JSON.stringify({ orders: updatedOrders }, null, 2) + "\n";
      await handleGitHubFileRequest(
        "PUT",
        githubConfig.token,
        {
          owner: githubConfig.owner,
          repo: githubConfig.repo,
          path: ordersPath,
          ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
        },
        { content },
      );
      setNotice({
        text: `Data pesanan berhasil disimpan ke ${ordersPath} di GitHub!`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : "Gagal menyimpan pesanan ke GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleLoadFromGitHub() {
    if (!githubConfig.token || !githubConfig.owner || !githubConfig.repo) {
      setNotice({
        text: "Isi Token, Owner, dan Repo di sidebar terlebih dahulu.",
        kind: "error",
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const result = await handleGitHubFileRequest("GET", githubConfig.token, {
        owner: githubConfig.owner,
        repo: githubConfig.repo,
        path: ordersPath,
        ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
      });
      if (!result.content) throw new Error("Isi file kosong.");
      const parsed = JSON.parse(result.content);
      const loaded = Array.isArray(parsed)
        ? (parsed as Order[])
        : ((parsed as { orders?: Order[] }).orders ?? []);
      setOrders(loaded);
      setNotice({
        text: `Data pesanan dimuat dari ${ordersPath}.`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : "Gagal memuat pesanan dari GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveOrderEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingOrder) return;

    const nextOrders = orders.map((ord) =>
      ord.idOrder === editingOrder.idOrder ? editingOrder : ord,
    );
    setOrders(nextOrders);
    if (selectedOrder?.idOrder === editingOrder.idOrder) {
      setSelectedOrder(editingOrder);
    }
    const targetOrder = editingOrder;
    setEditingOrder(null);

    if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
      setBusy(true);
      setNotice(null);
      try {
        await handleGitHubFileRequest(
          "PATCH",
          githubConfig.token,
          {
            owner: githubConfig.owner,
            repo: githubConfig.repo,
            path: ordersPath,
            ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
          },
          {
            arrayKey: "orders",
            id: targetOrder.idOrder,
            idKey: "idOrder",
            patch: targetOrder,
          },
        );
        setNotice({
          text: `Pesanan ${targetOrder.orderNumber} diperbarui di GitHub!`,
          kind: "success",
        });
      } catch (err) {
        setNotice({
          text:
            err instanceof Error
              ? `Tersimpan lokal, gagal patch ke GitHub: ${err.message}`
              : "Gagal memperbarui di GitHub.",
          kind: "error",
        });
      } finally {
        setBusy(false);
      }
    } else {
      setNotice({
        text: `Pesanan ${targetOrder.orderNumber} diperbarui secara lokal.`,
        kind: "success",
      });
    }
  }

  async function handleDeleteOrder(idOrder: string, orderNumber: string) {
    if (!window.confirm(`Hapus permanen pesanan ${orderNumber} (${idOrder})?`)) {
      return;
    }

    const nextOrders = orders.filter((ord) => ord.idOrder !== idOrder);
    setOrders(nextOrders);
    if (selectedOrder?.idOrder === idOrder) setSelectedOrder(null);
    if (editingOrder?.idOrder === idOrder) setEditingOrder(null);

    if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
      setBusy(true);
      setNotice(null);
      try {
        await handleGitHubFileRequest(
          "DELETE",
          githubConfig.token,
          {
            owner: githubConfig.owner,
            repo: githubConfig.repo,
            path: ordersPath,
            ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
          },
          {
            arrayKey: "orders",
            id: idOrder,
            idKey: "idOrder",
          },
        );
        setNotice({
          text: `Pesanan ${orderNumber} dihapus dari GitHub (${ordersPath}).`,
          kind: "success",
        });
      } catch (err) {
        setNotice({
          text:
            err instanceof Error
              ? `Terhapus lokal, gagal hapus di GitHub: ${err.message}`
              : "Gagal menghapus di GitHub.",
          kind: "error",
        });
      } finally {
        setBusy(false);
      }
    } else {
      setNotice({
        text: `Pesanan ${orderNumber} dihapus secara lokal.`,
        kind: "success",
      });
    }
  }

  return (
    <div className="space-y-6">
            {/* Header & GitHub Sync */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Orders &amp; Delivery
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Pantau pesanan, tugaskan driver (<code className="font-mono">idDriver</code>), dan cek kondisi rantai dingin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadFromGitHub}
            disabled={busy}
            className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Muat dari GitHub
          </button>

          <button
            type="button"
            onClick={() => handleSaveToGitHub()}
            disabled={busy}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            {busy ? "Menyimpan..." : "Simpan ke GitHub ↗"}
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            notice.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Pendapatan Lunas
          </p>
          <p className="mt-1.5 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatRupiah(stats.totalRevenue)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Perlu Diproses
          </p>
          <p className="mt-1.5 text-xl font-bold text-amber-600 dark:text-amber-400">
            {stats.pendingCount} Pesanan
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Sedang Diantar (Shipped)
          </p>
          <p className="mt-1.5 text-xl font-bold text-sky-600 dark:text-sky-400">
            {stats.activeDeliveryCount} Kurir
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Selesai (Completed)
          </p>
          <p className="mt-1.5 text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {stats.completedCount} Pesanan
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["All", "Pending", "Processing", "Shipped", "Completed", "Cancelled"] as const).map(
            (status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                      : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  {status}
                </button>
              );
            },
          )}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari #ORD, pelanggan, atau driver..."
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none sm:w-72 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      {/* Responsive Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Driver &amp; Kondisi</th>
                <th className="px-4 py-3">Total &amp; Bayar</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredOrders.map((ord) => (
                <tr
                  key={ord.idOrder}
                  className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                >
                  <td className="px-4 py-3.5">
                    <p className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      {ord.orderNumber}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500">{ord.idOrder}</p>
                    <p className="text-[11px] text-zinc-400">
                      {formatDateTime(ord.orderDate)}
                    </p>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {ord.customer.name}
                    </p>
                    <p className="text-[11px] text-zinc-500">{ord.customer.phone}</p>
                    <p className="line-clamp-1 max-w-xs text-[11px] text-zinc-400">
                      {ord.customer.address}
                    </p>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-medium text-zinc-800 dark:text-zinc-200">
                      {ord.shipping.driverName
                        ? `${ord.shipping.driverName} (${ord.shipping.idDriver})`
                        : "Belum ada driver"}
                    </p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                      {ord.shipping.condition.deliveryState} ·{" "}
                      {ord.shipping.condition.packageCondition}
                    </p>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-bold text-zinc-900 dark:text-zinc-100">
                      {formatRupiah(ord.grandTotal)}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {ord.paymentMethod} ·{" "}
                      <span
                        className={
                          ord.paymentStatus === "Paid"
                            ? "font-semibold text-emerald-600 dark:text-emerald-400"
                            : "font-semibold text-amber-600 dark:text-amber-400"
                        }
                      >
                        {ord.paymentStatus}
                      </span>
                    </p>
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        ord.status === "Completed"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : ord.status === "Shipped"
                            ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                            : ord.status === "Cancelled"
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                              : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {ord.status}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                                            <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Detail
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingOrder({
                            ...ord,
                            shipping: {
                              ...ord.shipping,
                              condition: { ...ord.shipping.condition },
                            },
                          })
                        }
                        className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                      >
                        Update
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(ord.idOrder, ord.orderNumber)}
                        disabled={busy}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-xs text-zinc-500"
                  >
                    Tidak ada pesanan yang cocok dengan filter saat ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <div>
                <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {selectedOrder.orderNumber} · {selectedOrder.idOrder}
                </span>
                <h3 className="mt-0.5 text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  Detail Pesanan &amp; Pengiriman
                </h3>
                <p className="text-xs text-zinc-500">
                  {formatDateTime(selectedOrder.orderDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              {/* Customer & Driver Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <p className="text-[11px] font-semibold uppercase text-zinc-400">
                    Penerima
                  </p>
                  <p className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                    {selectedOrder.customer.name}
                  </p>
                  <p className="text-zinc-500">{selectedOrder.customer.phone}</p>
                  <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                    {selectedOrder.customer.address}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <p className="text-[11px] font-semibold uppercase text-zinc-400">
                    Kurir &amp; Kondisi Paket
                  </p>
                  <p className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                    {selectedOrder.shipping.courier}
                  </p>
                  <p className="text-zinc-500">
                    Driver:{" "}
                    {selectedOrder.shipping.driverName
                      ? `${selectedOrder.shipping.driverName} (${selectedOrder.shipping.idDriver})`
                      : "-"}
                  </p>
                  <p className="mt-1 font-medium text-emerald-600 dark:text-emerald-400">
                    {selectedOrder.shipping.condition.deliveryState} ·{" "}
                    {selectedOrder.shipping.condition.temperatureStatus}
                  </p>
                  <p className="text-zinc-500">
                    Paket: {selectedOrder.shipping.condition.packageCondition}
                  </p>
                </div>
              </div>

              {/* Order Items */}
              <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {selectedOrder.items.map((item) => (
                  <div
                    key={`${item.idProduct}-${item.idItem}`}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="h-10 w-10 rounded-lg border border-zinc-200 object-cover dark:border-zinc-700"
                        />
                      )}
                      <div>
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">
                          {item.productName} ({item.namaItem})
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {item.qty} × {formatRupiah(item.finalPrice)}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal Produk</span>
                  <span>{formatRupiah(selectedOrder.subtotalAmount)}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Ongkos Kirim</span>
                  <span>{formatRupiah(selectedOrder.shipping.shippingCost)}</span>
                </div>
                <div className="flex justify-between border-t border-zinc-200 pt-2 text-sm font-extrabold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
                  <span>Grand Total</span>
                  <span>{formatRupiah(selectedOrder.grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Update Order / Driver / Shipping Condition Modal */}
      {editingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setEditingOrder(null)}
        >
          <form
            onSubmit={handleSaveOrderEdit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <div>
                <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {editingOrder.idOrder}
                </span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  Update Pesanan — {editingOrder.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                ✕
              </button>
            </div>

            {/* Order & Payment Status */}
            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Status Pesanan
                </span>
                <select
                  value={editingOrder.status}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      status: e.target.value as OrderStatus,
                    })
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Status Pembayaran
                </span>
                <select
                  value={editingOrder.paymentStatus}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      paymentStatus: e.target.value as PaymentStatus,
                    })
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </label>
            </div>

            {/* Driver Assignment */}
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                Penugasan Driver
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    ID Driver (`idDriver`)
                  </span>
                  <input
                    value={editingOrder.shipping.idDriver ?? ""}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        shipping: {
                          ...editingOrder.shipping,
                          idDriver: e.target.value.trim() || null,
                        },
                      })
                    }
                    placeholder="drv-01"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Nama Driver
                  </span>
                  <input
                    value={editingOrder.shipping.driverName ?? ""}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        shipping: {
                          ...editingOrder.shipping,
                          driverName: e.target.value || null,
                        },
                      })
                    }
                    placeholder="Muh. Irfan"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </label>
              </div>
            </div>

            {/* Shipping Cold-Chain Condition */}
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                Kondisi Pengiriman &amp; Rantai Dingin
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Status Pengantaran
                  </span>
                  <select
                    value={editingOrder.shipping.condition.deliveryState}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        shipping: {
                          ...editingOrder.shipping,
                          condition: {
                            ...editingOrder.shipping.condition,
                            deliveryState: e.target.value,
                            deliveredAt:
                              e.target.value === "Delivered"
                                ? new Date().toISOString()
                                : null,
                          },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    <option value="Awaiting Pickup">Awaiting Pickup</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Returned">Returned</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Kondisi Kemasan
                  </span>
                  <select
                    value={editingOrder.shipping.condition.packageCondition}
                    onChange={(e) =>
                      setEditingOrder({
                        ...editingOrder,
                        shipping: {
                          ...editingOrder.shipping,
                          condition: {
                            ...editingOrder.shipping.condition,
                            packageCondition: e.target.value,
                          },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  >
                    <option value="Stored in Freezer">Stored in Freezer</option>
                    <option value="Sealed & Insulated">Sealed &amp; Insulated</option>
                    <option value="Frozen Solid (Cold Box)">
                      Frozen Solid (Cold Box)
                    </option>
                    <option value="Damaged">Damaged</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Status Suhu (`temperatureStatus`)
                </span>
                <input
                  value={editingOrder.shipping.condition.temperatureStatus}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      shipping: {
                        ...editingOrder.shipping,
                        condition: {
                          ...editingOrder.shipping.condition,
                          temperatureStatus: e.target.value,
                        },
                      },
                    })
                  }
                  placeholder="Optimal (-18°C)"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </label>
                          </div>

            {/* Footer Buttons */}
            <div className="flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950"
              >
                {busy ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

