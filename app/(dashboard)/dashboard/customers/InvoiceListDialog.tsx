"use client";

import { useMemo, useState } from "react";
import type { Invoice, InvoiceStatus } from "../invoices/InvoicesView";

type InvoiceListDialogProps = {
  open: boolean;
  title?: string;
  subtitle?: string;
  invoices: Invoice[];
  onClose: () => void;
  onStatusChange?: (invoiceId: string, nextStatus: InvoiceStatus) => void;
  onSelectInvoice?: (invoice: Invoice) => void;
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function InvoiceListDialog({
  open,
  title = "Daftar & Status Invoice",
  subtitle = "Ringkasan tagihan dan status pembayaran",
  invoices,
  onClose,
  onStatusChange,
  onSelectInvoice,
}: InvoiceListDialogProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | InvoiceStatus>("All");
  const [expandedId, setExpandedId] = useState<string | null>(
    invoices[0]?.id ?? null,
  );

  const summary = useMemo(() => {
    let total = 0;
    let paid = 0;
    let unpaid = 0;

    invoices.forEach((inv) => {
      const amount = Number(inv.totalAmount) || 0;
      total += amount;
      if (inv.status === "Paid") paid += amount;
      else unpaid += amount;
    });

    return { total, paid, unpaid };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter(
      (inv) => statusFilter === "All" || inv.status === statusFilter,
    );
  }, [invoices, statusFilter]);

  if (!open) return null;

  return (
        <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-list-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 p-5 dark:border-zinc-800">
          <div>
            <h2
              id="invoice-list-dialog-title"
              className="text-lg font-bold text-zinc-900 dark:text-zinc-100"
            >
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            ✕
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-2 border-b border-zinc-200 bg-zinc-50/80 px-5 py-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
          <div>
            <p className="text-[11px] text-zinc-500">Total Tagihan</p>
            <p className="font-bold text-zinc-900 dark:text-zinc-100">
              {formatRupiah(summary.total)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-500">Sudah Lunas</p>
            <p className="font-bold text-emerald-600 dark:text-emerald-400">
              {formatRupiah(summary.paid)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-zinc-500">Belum Lunas</p>
            <p className="font-bold text-amber-600 dark:text-amber-400">
              {formatRupiah(summary.unpaid)}
            </p>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
          {(["All", "Paid", "Pending", "Overdue"] as const).map((status) => {
            const active = statusFilter === status;
            const count =
              status === "All"
                ? invoices.length
                : invoices.filter((i) => i.status === status).length;

            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                    : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                }`}
              >
                {status} ({count})
              </button>
            );
          })}
        </div>

        {/* Scrollable Invoice List */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5 text-xs">
          {filteredInvoices.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 py-10 text-center text-zinc-500 dark:border-zinc-800">
              Tidak ada invoice dengan status <strong>{statusFilter}</strong>.
            </div>
          ) : (
            filteredInvoices.map((inv) => {
              const isExpanded = expandedId === inv.id;

              return (
                <div
                  key={inv.id}
                  className="overflow-hidden rounded-xl border border-zinc-200 bg-white transition dark:border-zinc-800 dark:bg-zinc-950/50"
                >
                  {/* Invoice Row Summary */}
                  <div className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
                          {inv.invoiceNumber}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-400">
                          ({inv.id})
                        </span>
                      </div>
                      <p className="font-medium text-zinc-700 dark:text-zinc-300">
                        {inv.customerName}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Terbit: {inv.invoiceDate} · Jatuh Tempo: {inv.expireDate}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <span className="mr-1 text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                        {formatRupiah(inv.totalAmount)}
                      </span>

                      {/* Inline Status Selector or Static Badge */}
                      {onStatusChange ? (
                        <select
                          aria-label={`Status ${inv.invoiceNumber}`}
                          value={inv.status}
                          onChange={(e) =>
                            onStatusChange(
                              inv.id,
                              e.target.value as InvoiceStatus,
                            )
                          }
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition focus:outline-none ${
                            inv.status === "Paid"
                              ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                              : inv.status === "Pending"
                                ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                                : "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                          }`}
                        >
                          <option
                            value="Paid"
                            className="bg-white text-emerald-700 dark:bg-zinc-900 dark:text-emerald-300"
                          >
                            Paid
                          </option>
                          <option
                            value="Pending"
                            className="bg-white text-amber-700 dark:bg-zinc-900 dark:text-amber-300"
                          >
                            Pending
                          </option>
                          <option
                            value="Overdue"
                            className="bg-white text-rose-700 dark:bg-zinc-900 dark:text-rose-300"
                          >
                            Overdue
                          </option>
                        </select>
                      ) : (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            inv.status === "Paid"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : inv.status === "Pending"
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {inv.status}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : inv.id)
                        }
                        className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        {isExpanded ? "Tutup Item ▲" : `Item (${inv.items.length}) ▼`}
                      </button>
                    </div>
                  </div>

                  {/* Expandable Line Items */}
                  {isExpanded && (
                    <div className="border-t border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                      <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800">
                        {inv.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between py-2 text-[11px]"
                          >
                            <div>
                              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                                {item.name}
                              </span>{" "}
                              <span className="text-zinc-500">
                                ({item.qty} × {formatRupiah(item.price)})
                              </span>
                            </div>
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                              {formatRupiah(item.subtotal)}
                            </span>
                          </div>
                        ))}
                      </div>



                      {onSelectInvoice && (
                        <div className="mt-2.5 flex justify-end border-t border-zinc-200/80 pt-2 dark:border-zinc-800">
                          <button
                            type="button"
                            onClick={() => onSelectInvoice(inv)}
                            className="text-[11px] font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                          >
                            Buka Nota Lengkap →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-zinc-200 bg-zinc-50/60 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}

