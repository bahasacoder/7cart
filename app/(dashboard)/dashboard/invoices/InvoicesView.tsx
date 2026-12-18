"use client";

import { useMemo, useState, type FormEvent } from "react";
import invoicesData from "@/data/invoices.json";
import { handleGitHubFileRequest } from "@/lib/githubFile";
import { useDashboard } from "@/app/(dashboard)/dashboard/DashboardContext";
import EditInvoiceDialog from "./EditInvoiceDialog";

export type InvoiceStatus = "Paid" | "Pending" | "Overdue";

export type InvoiceItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
  subtotal: number;
};

export type Invoice = {
  id: string;
  idCustomer: string;
  idSeller: string;
  invoiceNumber: string;
  invoiceDate: string;
  expireDate: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  status: InvoiceStatus;
  totalAmount: number;
  items: InvoiceItem[];
};

const INITIAL_INVOICES: Invoice[] = Array.isArray(invoicesData)
  ? (invoicesData as Invoice[])
  : [];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function InvoicesView({
  initialInvoices,
  invoicePath = "data/invoices.json",
}: {
  initialInvoices?: Invoice[];
  invoicePath?: string;
}) {
  const { githubConfig } = useDashboard();

  const [invoices, setInvoices] = useState<Invoice[]>(
    initialInvoices ?? INITIAL_INVOICES,
  );
  const [statusFilter, setStatusFilter] = useState<"All" | InvoiceStatus>("All");
  const [search, setSearch] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null); 
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{
    text: string;
    kind: "success" | "error";
  } | null>(null);

  const stats = useMemo(() => {
    let totalAmount = 0;
    let paidAmount = 0;
    let pendingAmount = 0;
    let overdueCount = 0;

    invoices.forEach((inv) => {
      const amount = Number(inv.totalAmount) || 0;
      totalAmount += amount;
      if (inv.status === "Paid") paidAmount += amount;
      if (inv.status === "Pending") pendingAmount += amount;
      if (inv.status === "Overdue") overdueCount += 1;
    });

    return { totalAmount, paidAmount, pendingAmount, overdueCount };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesStatus = statusFilter === "All" || inv.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.idCustomer.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [invoices, statusFilter, search]);

  // Save root array directly to data/invoices.json on GitHub
  async function handleSaveToGitHub(updatedList: Invoice[] = invoices) {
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
      const content = JSON.stringify(updatedList, null, 2) + "\n";
      await handleGitHubFileRequest(
        "PUT",
        githubConfig.token,
        {
          owner: githubConfig.owner,
          repo: githubConfig.repo,
          path: invoicePath,
          ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
        },
        { content },
      );
      setNotice({
        text: `Berhasil disimpan ke ${invoicePath} di GitHub!`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : "Gagal menyimpan invoice ke GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  // Load root array from data/invoices.json on GitHub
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
        path: invoicePath,
        ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
      });
      if (!result.content) throw new Error("Isi file kosong.");
      const parsed = JSON.parse(result.content);
      if (!Array.isArray(parsed)) {
        throw new Error("Format invoices.json harus berupa array root [...].");
      }
      setInvoices(parsed as Invoice[]);
      setNotice({
        text: `Data invoice dimuat dari ${invoicePath}.`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : "Gagal memuat invoice dari GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }
  // Delete Invoice by ID (updates state + commits directly to GitHub if token is set)
  async function handleDeleteInvoice(invoiceId: string, invoiceNumber: string) {
    if (!window.confirm(`Hapus permanen invoice ${invoiceNumber} (${invoiceId})?`)) {
      return;
    }

    const nextInvoices = invoices.filter((inv) => inv.id !== invoiceId);
    setInvoices(nextInvoices);
    if (selectedInvoice?.id === invoiceId) setSelectedInvoice(null);
    if (editingInvoice?.id === invoiceId) setEditingInvoice(null);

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
            path: invoicePath,
            ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
          },
          { id: invoiceId, idKey: "id" },
        );
        setNotice({
          text: `Invoice ${invoiceNumber} dihapus dari GitHub (${invoicePath}).`,
          kind: "success",
        });
      } catch (err) {
        setNotice({
          text:
            err instanceof Error
              ? `Terhapus di lokal, namun gagal sinkron ke GitHub: ${err.message}`
              : "Gagal menghapus di GitHub.",
          kind: "error",
        });
      } finally {
        setBusy(false);
      }
    } else {
      setNotice({
        text: `Invoice ${invoiceNumber} dihapus dari daftar lokal. Klik 'Simpan ke GitHub' setelah mengisi kredensial.`,
        kind: "success",
      });
    }
  }

  // Save Edited Invoice (updates state + patches directly on GitHub if token is set)
  async function handleSaveEditedInvoice(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingInvoice) return;

    const recalculatedItems = editingInvoice.items.map((item) => ({
      ...item,
      subtotal: (Number(item.qty) || 0) * (Number(item.price) || 0),
    }));
    const recalculatedTotal = recalculatedItems.reduce(
      (sum, item) => sum + item.subtotal,
      0,
    );

    const finalizedInvoice: Invoice = {
      ...editingInvoice,
      items: recalculatedItems,
      totalAmount: recalculatedTotal,
    };

    const nextInvoices = invoices.map((inv) =>
      inv.id === finalizedInvoice.id ? finalizedInvoice : inv,
    );
    setInvoices(nextInvoices);
    if (selectedInvoice?.id === finalizedInvoice.id) {
      setSelectedInvoice(finalizedInvoice);
    }
    setEditingInvoice(null);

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
            path: invoicePath,
            ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
          },
          {
            id: finalizedInvoice.id,
            idKey: "id",
            patch: finalizedInvoice,
          },
        );
        setNotice({
          text: `Invoice ${finalizedInvoice.invoiceNumber} diperbarui di GitHub!`,
          kind: "success",
        });
      } catch (err) {
        setNotice({
          text:
            err instanceof Error
              ? `Tersimpan di lokal, gagal patch ke GitHub: ${err.message}`
              : "Gagal memperbarui di GitHub.",
          kind: "error",
        });
      } finally {
        setBusy(false);
      }
    } else {
      setNotice({
        text: `Invoice ${finalizedInvoice.invoiceNumber} diperbarui secara lokal.`,
        kind: "success",
      });
    }
  }
function handleMarkAsPaid(invoiceId: string, invoiceNumber: string) {
    const nextInvoices = invoices.map((inv) =>
      inv.id === invoiceId ? { ...inv, status: "Paid" as const } : inv,
    );
    setInvoices(nextInvoices);
    if (selectedInvoice?.id === invoiceId) {
      setSelectedInvoice((prev) => (prev ? { ...prev, status: "Paid" } : null));
    }
    setNotice({
      text: `Invoice ${invoiceNumber} ditandai Lunas. Klik 'Simpan ke GitHub' untuk menyimpan.`,
      kind: "success",
    });
  }

  function updateEditingItem(
    index: number,
    field: "name" | "qty" | "price",
    value: string | number,
  ) {
    if (!editingInvoice) return;
    const nextItems = editingInvoice.items.map((item, idx) => {
      if (idx !== index) return item;
      const updated = { ...item, [field]: value };
      updated.subtotal = (Number(updated.qty) || 0) * (Number(updated.price) || 0);
      return updated;
    });
    const nextTotal = nextItems.reduce((sum, it) => sum + it.subtotal, 0);
    setEditingInvoice({
      ...editingInvoice,
      items: nextItems,
      totalAmount: nextTotal,
    });
  }

 function addEditingItem() {
    if (!editingInvoice) return;
    const newItem: InvoiceItem = {
      id: `prod-${crypto.randomUUID().slice(0, 6)}`,
      name: "",
      qty: 1,
      price: 0,
      subtotal: 0,
    };
    setEditingInvoice({
      ...editingInvoice,
      items: [...editingInvoice.items, newItem],
    });
  }

  function removeEditingItem(index: number) {
    if (!editingInvoice) return;
    const nextItems = editingInvoice.items.filter((_, idx) => idx !== index);
    const nextTotal = nextItems.reduce((sum, it) => sum + it.subtotal, 0);
    setEditingInvoice({
      ...editingInvoice,
      items: nextItems,
      totalAmount: nextTotal,
    });
  }

  function getInvoiceTotal(inv: Invoice) {
    const totalAmount = Number(inv.totalAmount);
    if (Number.isFinite(totalAmount) && totalAmount > 0) return totalAmount;

    return inv.items.reduce((total, item) => {
      const quantity = Number(item.qty) || 0;
      const price = Number(item.price) || 0;
      return total + quantity * price;
    }, 0);
  }

  return (
    <div className="space-y-6">
      {/* Page Header & GitHub Sync Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Invoices
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Kelola tagihan pelanggan dan sinkronkan langsung ke{" "}
            <code className="font-mono text-[11px]">{invoicePath}</code>.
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

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Total Tagihan
          </p>
          <p className="mt-1.5 text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {formatRupiah(stats.totalAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Lunas (Paid)
          </p>
          <p className="mt-1.5 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatRupiah(stats.paidAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Menunggu Pembayaran
          </p>
          <p className="mt-1.5 text-xl font-bold text-amber-600 dark:text-amber-400">
            {formatRupiah(stats.pendingAmount)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Jatuh Tempo (Overdue)
          </p>
          <p className="mt-1.5 text-xl font-bold text-rose-600 dark:text-rose-400">
            {stats.overdueCount} Invoice
          </p>
        </div>
      </section>

            {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["All", "Paid", "Pending", "Overdue"] as const).map((status) => {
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
          })}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor invoice, order, atau pelanggan..."
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none sm:w-72 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      {/* Responsive Invoices Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                >
                  {/* No. Invoice & ID */}
                  <td className="px-4 py-3.5">
                    <p className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      {inv.invoiceNumber}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      {inv.id} · {inv.idSeller}
                    </p>
                  </td>

                  {/* Pelanggan */}
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {inv.customerName}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      {inv.idCustomer}
                    </p>
                  </td>

                  {/* Tanggal Terbit & Jatuh Tempo */}
                  <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-300">
                    <p>Terbit: {inv.invoiceDate}</p>
                    <p className="text-[11px] text-zinc-400">
                      Tempo: {inv.expireDate}
                    </p>
                  </td>

                  {/* Total Tagihan */}
                  <td className="px-4 py-3.5 font-semibold text-zinc-900 dark:text-zinc-100">
                    {formatRupiah(inv.totalAmount)}
                  </td>

                  {/* Status Badge */}
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        inv.status === "Paid"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : inv.status === "Pending"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>

                  {/* Action Buttons */}
                                    <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(inv)}
                        className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Detail
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingInvoice({
                            ...inv,
                            items: inv.items.map((it) => ({ ...it })),
                          })
                        }
                        className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                      >
                        Edit
                      </button>

                      {inv.status !== "Paid" && (
                        <button
                          type="button"
                          onClick={() => handleMarkAsPaid(inv.id, inv.invoiceNumber)}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950"
                        >
                          Lunas
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteInvoice(inv.id, inv.invoiceNumber)}
                        disabled={busy}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredInvoices.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-xs text-zinc-500"
                  >
                    Tidak ada invoice yang cocok dengan filter saat ini.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Invoice Receipt Modal */}
      {selectedInvoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedInvoice(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <div>
                <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {selectedInvoice.id}
                </span>
                <h3 className="mt-0.5 text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  Rincian Invoice
                </h3>
                <p className="text-xs text-zinc-500">
                  Invoice {selectedInvoice.invoiceNumber} · {selectedInvoice.invoiceDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              {/* Customer Details */}
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {selectedInvoice.customerName}
                </p>
                <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                  {selectedInvoice.customerPhone}
                </p>
                <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
                  {selectedInvoice.customerAddress}
                </p>
              </div>

              {/* Line Items */}
              <div className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                {selectedInvoice.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {item.qty} × {formatRupiah(item.price)}
                      </p>
                    </div>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatRupiah(item.qty * item.price)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Grand Total */}
              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold text-zinc-600 dark:text-zinc-400">
                  Total Pembayaran
                </span>
                <span className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
                  {formatRupiah(getInvoiceTotal(selectedInvoice))}
                </span>
              </div>
            </div>

                        {/* Modal Actions */}
            <div className="mt-6 flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Cetak Nota
              </button>

              {selectedInvoice.status !== "Paid" && (
                <button
                  type="button"
                  onClick={() =>
                    handleMarkAsPaid(selectedInvoice.id, selectedInvoice.invoiceNumber)
                  }
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950"
                >
                  Konfirmasi Lunas
                </button>
              )}
            </div>
          </div>
        </div>
      )}
            {/* Edit Invoice Dialog */}
      <EditInvoiceDialog
        key={editingInvoice?.id ?? "closed"}
        open={Boolean(editingInvoice)}
        invoice={editingInvoice}
        busy={busy}
        onClose={() => setEditingInvoice(null)}
        onSave={async (updatedInvoice) => {
          const nextInvoices = invoices.map((inv) =>
            inv.id === updatedInvoice.id ? updatedInvoice : inv,
          );
          setInvoices(nextInvoices);
          if (selectedInvoice?.id === updatedInvoice.id) {
            setSelectedInvoice(updatedInvoice);
          }
          setEditingInvoice(null);

          if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
            await handleSaveToGitHub(nextInvoices);
          } else {
            setNotice({
              text: `Invoice ${updatedInvoice.invoiceNumber} diperbarui secara lokal.`,
              kind: "success",
            });
          }
        }}
      />
    </div>
  );
}

