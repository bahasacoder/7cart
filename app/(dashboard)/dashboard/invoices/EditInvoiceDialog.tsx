"use client";

import { useState, type FormEvent } from "react";
import type { Invoice, InvoiceItem, InvoiceStatus } from "./InvoicesView";

type EditInvoiceDialogProps = {
  open: boolean;
  invoice: Invoice | null;
  busy?: boolean;
  onClose: () => void;
  onSave: (updatedInvoice: Invoice) => void | Promise<void>;
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function EditInvoiceDialog({
  open,
  invoice,
  busy = false,
  onClose,
  onSave,
}: EditInvoiceDialogProps) {
  const [invoiceNumber, setInvoiceNumber] = useState(
    invoice?.invoiceNumber ?? "",
  );
  const [customerName, setCustomerName] = useState(invoice?.customerName ?? "");
  const [idCustomer, setIdCustomer] = useState(invoice?.idCustomer ?? "");
  const [idSeller, setIdSeller] = useState(invoice?.idSeller ?? "");
  const [invoiceDate, setInvoiceDate] = useState(invoice?.invoiceDate ?? "");
  const [expireDate, setExpireDate] = useState(invoice?.expireDate ?? "");
  const [status, setStatus] = useState<InvoiceStatus>(
    invoice?.status ?? "Pending",
  );
  const [items, setItems] = useState<InvoiceItem[]>(
    () => invoice?.items.map((item) => ({ ...item })) ?? [],
  );

  if (!open || !invoice) return null;

  const totalAmount = items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
    0,
  );

  function handleItemChange(
    index: number,
    field: "name" | "qty" | "price",
    value: string | number,
  ) {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const updated = { ...item, [field]: value };
        updated.subtotal =
          (Number(updated.qty) || 0) * (Number(updated.price) || 0);
        return updated;
      }),
    );
  }

  function handleAddItem() {
    setItems((prev) => [
      ...prev,
      {
        id: `prod-${crypto.randomUUID().slice(0, 6)}`,
        name: "",
        qty: 1,
        price: 0,
        subtotal: 0,
      },
    ]);
  }

  function handleRemoveItem(index: number) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!invoice) return;

    const finalizedItems: InvoiceItem[] = items.map((item) => {
      const qty = Math.max(1, Number(item.qty) || 1);
      const price = Math.max(0, Number(item.price) || 0);
      return {
        ...item,
        name: item.name.trim(),
        qty,
        price,
        subtotal: qty * price,
      };
    });

    const finalizedTotal = finalizedItems.reduce(
      (sum, it) => sum + it.subtotal,
      0,
    );

    await onSave({
      ...invoice,
      invoiceNumber: invoiceNumber.trim(),
      customerName: customerName.trim(),
      idCustomer: idCustomer.trim(),
      idSeller: idSeller.trim(),
      invoiceDate,
      expireDate,
      status,
      items: finalizedItems,
      totalAmount: finalizedTotal,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-invoice-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              {invoice.id}
            </span>
            <h2
              id="edit-invoice-dialog-title"
              className="mt-0.5 text-lg font-bold text-zinc-900 dark:text-zinc-100"
            >
              Edit Invoice — {invoice.invoiceNumber}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Perbarui informasi tagihan, tanggal jatuh tempo, dan daftar item.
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

        {/* Invoice Metadata Fields */}
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Nomor Invoice *
            </span>
            <input
              required
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder="INV/2026/12/001"
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-zinc-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>

                    <label className="block space-y-1.5">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Status Pembayaran
            </span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className={`w-full rounded-xl border px-3 py-2 font-semibold transition focus:outline-none ${
                status === "Paid"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-700 focus:border-emerald-500 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : status === "Pending"
                    ? "border-amber-300 bg-amber-50 text-amber-700 focus:border-amber-500 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                    : "border-rose-300 bg-rose-50 text-rose-700 focus:border-rose-500 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
              }`}
            >
              <option
                value="Paid"
                className="bg-white text-emerald-700 dark:bg-zinc-900 dark:text-emerald-300"
              >
                Paid (Lunas)
              </option>
              <option
                value="Pending"
                className="bg-white text-amber-700 dark:bg-zinc-900 dark:text-amber-300"
              >
                Pending (Menunggu)
              </option>
              <option
                value="Overdue"
                className="bg-white text-rose-700 dark:bg-zinc-900 dark:text-rose-300"
              >
                Overdue (Jatuh Tempo)
              </option>
            </select>
          </label>


          <label className="block space-y-1.5">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Nama Pelanggan *
            </span>
            <input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Budi Santoso"
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1.5">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                ID Customer
              </span>
              <input
                required
                value={idCustomer}
                onChange={(e) => setIdCustomer(e.target.value)}
                placeholder="cust-101"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                ID Seller
              </span>
              <input
                required
                value={idSeller}
                onChange={(e) => setIdSeller(e.target.value)}
                placeholder="sell-501"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Tanggal Terbit (`invoiceDate`)
            </span>
            <input
              type="date"
              required
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Jatuh Tempo (`expireDate`)
            </span>
            <input
              type="date"
              required
              value={expireDate}
              onChange={(e) => setExpireDate(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
        </div>

                {/* Dynamic Invoice Line Items */}
        <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              Daftar Item Tagihan ({items.length})
            </span>
            <button
              type="button"
              onClick={handleAddItem}
              className="rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              + Tambah Item
            </button>
          </div>

          <div className="space-y-2.5">
            {items.map((item, idx) => {
              const lineSubtotal =
                (Number(item.qty) || 0) * (Number(item.price) || 0);

              return (
                <div
                  key={item.id}
                  className="space-y-2 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <input
                        required
                        placeholder="Nama produk..."
                        value={item.name}
                        onChange={(e) =>
                          handleItemChange(idx, "name", e.target.value)
                        }
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <input
                        type="number"
                        min={1}
                        required
                        aria-label="Qty"
                        placeholder="Qty"
                        value={item.qty}
                        onChange={(e) =>
                          handleItemChange(
                            idx,
                            "qty",
                            Math.max(1, Number(e.target.value) || 1),
                          )
                        }
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <input
                        type="number"
                        min={0}
                        required
                        aria-label="Harga satuan"
                        placeholder="Harga"
                        value={item.price}
                        onChange={(e) =>
                          handleItemChange(
                            idx,
                            "price",
                            Math.max(0, Number(e.target.value) || 0),
                          )
                        }
                        className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        disabled={items.length <= 1}
                        className="w-full rounded-lg border border-rose-200 bg-rose-50 py-1.5 text-[11px] font-medium text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span className="font-mono">{item.id}</span>
                    <span>
                      Subtotal:{" "}
                      <strong className="text-zinc-800 dark:text-zinc-200">
                        {formatRupiah(lineSubtotal)}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Calculated Grand Total */}
          <div className="flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
              Total Tagihan Otomatis
            </span>
            <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatRupiah(totalAmount)}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            {busy ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}

