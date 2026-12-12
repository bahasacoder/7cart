"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FileText, ShoppingBag, Home } from "lucide-react";
import { useRouter } from "next/navigation";
import { Check, X, Eye, Download } from "lucide-react";

interface OrderSuccessDialogProps {
  open: boolean;
  onClose?: () => void;
  customerName?: string;
  shippingAddress?: string;
  invoiceNumber?: string;
  grandTotal?: number;
  invoiceUrl?: string; // Opsional: URL halaman detail invoice
  onViewInvoice?: () => void; // Opsional: Handler custom jika membuka modal/preview
  onDownloadInvoice?: () => void; // Opsional: Handler custom untuk unduh PDF/struk
}

export function OrderSuccessDialog({
  open,
  onClose,
  customerName,
  shippingAddress,
  invoiceNumber,
  grandTotal,
  invoiceUrl,
  onViewInvoice,
  onDownloadInvoice,
}: OrderSuccessDialogProps) {
  const router = useRouter();

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  // Fallback jika parent tidak mengirim prop onClose
  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      router.push("/products"); // Redirect ke halaman produk jika tidak ada onClose
    }
  };

  const resolvedInvoiceUrl =
    invoiceUrl || (invoiceNumber ? `/invoices/detail?invoiceNumber=${invoiceNumber}` : "#");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-success-title"
    >
      {/* Card Dialog */}
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-xl animate-in zoom-in-95 duration-200">
        {/* Tombol Close (Ikon X Pojok Kanan Atas) */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup dialog"
          className="absolute top-4 right-4 rounded-full p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-black cursor-pointer"
        >
          <X className="size-4" />
        </button>

        {/* Ikon Sukses */}
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-black text-white shadow-sm">
          <Check className="size-7 stroke-[2.5]" />
        </div>

        <h2 id="order-success-title" className="text-2xl font-bold text-black">
          Pesanan Berhasil!
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          Terima kasih,{" "}
          <span className="font-semibold text-black">
            {customerName || "Pelanggan"}
          </span>
          . Pesanan Anda sedang diproses dan akan dikirim ke{" "}
          <span className="font-semibold text-black">
            {shippingAddress || "alamat tujuan Anda"}
          </span>
          .
        </p>

        {/* Ringkasan Singkat & Aksi Invoice */}
        {(invoiceNumber || grandTotal !== undefined) && (
          <div className="mt-5 rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 text-left text-xs">
            {invoiceNumber && (
              <div className="flex items-center justify-between py-1">
                <span className="text-zinc-500">Nomor Invoice</span>
                <span className="font-mono font-semibold text-black">
                  {invoiceNumber}
                </span>
              </div>
            )}
            {grandTotal !== undefined && (
              <div className="flex items-center justify-between py-1">
                <span className="text-zinc-500">Total Pembayaran</span>
                <span className="font-semibold text-black">
                  Rp {grandTotal.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            {/* Tombol Lihat & Unduh Invoice */}
            {invoiceNumber && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-zinc-200/80 pt-3">
                {onViewInvoice ? (
                  <button
                    type="button"
                    onClick={onViewInvoice}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-black transition-colors hover:border-black hover:bg-zinc-100 cursor-pointer"
                  >
                    <Eye className="size-3.5" />
                    Lihat Invoice
                  </button>
                ) : (
                  <Link
                    href={resolvedInvoiceUrl}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-black transition-colors hover:border-black hover:bg-zinc-100"
                  >
                    <Eye className="size-3.5" />
                    Lihat Invoice
                  </Link>
                )}

                <button
                  type="button"
                  onClick={onDownloadInvoice ?? (() => window.print())}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-black transition-colors hover:border-black hover:bg-zinc-100 cursor-pointer"
                >
                  <Download className="size-3.5" />
                  Unduh Invoice
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tombol Navigasi Utama & Tombol Close */}
        <div className="mt-6 flex flex-col gap-2.5">
          <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link
              href="/invoices"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-[0.98]"
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>Invoices</span>
            </Link>

            <Link
              href="/products"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition-all hover:border-zinc-900 hover:bg-zinc-50 active:scale-[0.98]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span>Belanja</span>
            </Link>

            <Link
              href="/"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-transparent bg-zinc-100 px-5 py-3 text-sm font-semibold text-zinc-700 transition-all hover:bg-zinc-200 hover:text-zinc-900 active:scale-[0.98]"
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>Beranda</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex w-full items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-black cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
