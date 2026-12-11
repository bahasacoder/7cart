"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { deleteInvoice } from "@/lib/features/invoice/invoiceSlice";
import ElegantResponsiveInvoice from "./elegantInvoice"; // Pastikan Anda memiliki komponen ini untuk menampilkan invoice dengan template elegan
import {
  Search,
  FileText,
  Eye,
  Trash2,
  Calendar,
  ShoppingBag,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Printer,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function InvoicesPage() {
   const dispatch = useAppDispatch();
  const invoiceItems = useAppSelector((state) => state.invoice.items) ?? [];

  const [isMounted, setIsMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Handler hapus invoice dengan konfirmasi
  const handleDeleteInvoice = (invoiceNumber: string) => {
    if (!invoiceNumber) return;
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus invoice ${invoiceNumber}?`
    );
    if (confirmed) {
      dispatch(deleteInvoice(invoiceNumber));
      if (selectedInvoice?.invoiceNumber === invoiceNumber) {
        setSelectedInvoice(null);
      }
    }
  };

  // ... (kode filteredInvoices dan skeleton loading tetap sama)
  // Urutkan invoice terbaru di paling atas & terapkan pencarian + filter
    const filteredInvoices = useMemo(() => {
      return [...invoiceItems]
        .reverse()
        .filter((inv: any) => {
          const invNum = String(inv.invoiceNumber || "").toLowerCase();
          const customer = String(
            inv.customerName || inv.personalInfo?.fullName || ""
          ).toLowerCase();
          const query = searchQuery.toLowerCase();
  
          const matchesSearch = invNum.includes(query) || customer.includes(query);
  
          const invStatus = String(inv.status || "LUNAS").toUpperCase();
          const matchesStatus =
            statusFilter === "ALL" || invStatus === statusFilter;
  
          return matchesSearch && matchesStatus;
        });
    }, [invoiceItems, searchQuery, statusFilter]);
  
    // Cegah hydration error saat membaca state Redux / localStorage
    if (!isMounted) {
      return (
        <main className="min-h-screen bg-zinc-50 px-4 pt-24 pb-16">
          <div className="mx-auto max-w-5xl animate-pulse space-y-4">
            <div className="h-8 w-48 rounded-lg bg-zinc-200" />
            <div className="h-12 w-full rounded-xl bg-zinc-200" />
            <div className="h-32 w-full rounded-2xl bg-zinc-200" />
            <div className="h-32 w-full rounded-2xl bg-zinc-200" />
          </div>
        </main>
      );
    }

  // if (selectedInvoice) {
  //   return (
  //     <main className="min-h-screen bg-slate-100 pt-16">
  //       <ElegantResponsiveInvoice
  //         invoice={selectedInvoice}
  //         onBack={() => setSelectedInvoice(null)}
  //       />
  //     </main>
  //   );
  // }
  return (
    <main className="min-h-screen bg-zinc-50 px-4 pt-24 pb-16">
      <div className="mx-auto max-w-5xl">
        {/* Header Halaman */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
              Daftar Invoice
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Riwayat transaksi dan bukti pembayaran pesanan Anda.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <ShoppingBag className="size-4" />
            Belanja Lagi
          </Link>
        </div>

        {/* Bar Pencarian & Filter */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor invoice atau nama penerima..."
              className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-sm text-black shadow-2xs outline-none transition-colors placeholder:text-zinc-400 focus:border-black"
            />
          </div>

          <div className="flex items-center gap-2">
            {["ALL", "LUNAS", "PENDING"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  statusFilter === status
                    ? "bg-black text-white"
                    : "border border-zinc-200 bg-white text-zinc-600 hover:border-black hover:text-black"
                }`}
              >
                {status === "ALL" ? "Semua" : status}
              </button>
            ))}
          </div>
        </div>

        {/* Daftar Kartu Invoice */}
        <div className="mt-6 space-y-4">
          {filteredInvoices.map((invoice: any, index: number) => {
            const totalAmount = Number(
              invoice.totalAmount ?? invoice.grandTotal ?? 0
            );
            const status = String(invoice.status || "LUNAS").toUpperCase();
            const isPaid = status === "LUNAS" || status === "PAID";

            return (
              <div
                key={invoice.invoiceNumber || index}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs transition-all hover:border-zinc-400 sm:flex-row sm:items-center"
              >
                {/* Info Kiri */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link 
                      href={`/invoice/detail?invoiceNumber=${encodeURIComponent(invoice.invoiceNumber)}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-200"
                    >
                      <span className="font-mono text-sm font-bold text-black">
                        {invoice.invoiceNumber || `INV-00${index + 1}`}
                      </span>
                    </Link>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        isPaid
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                      }`}
                    >
                      {isPaid ? (
                        <CheckCircle2 className="size-3" />
                      ) : (
                        <Clock className="size-3" />
                      )}
                      {status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3.5" />
                      {invoice.createdAt || invoice.invoiceDate || "-"}
                    </span>
                    <span>•</span>
                    <span>
                      Penerima:{" "}
                      <strong className="font-medium text-zinc-800">
                        {invoice.customerName ||
                          invoice.personalInfo?.fullName ||
                          "Pelanggan"}
                      </strong>
                    </span>
                  </div>
                </div>

                {/* Info Kanan & Tombol Aksi */}
                <div className="flex items-center justify-between gap-4 border-t border-zinc-100 pt-3 sm:justify-end sm:border-none sm:pt-0">
                  <div className="text-left sm:text-right">
                    <span className="block text-[11px] font-medium text-zinc-400">
                      Total Tagihan
                    </span>
                    <span className="text-base font-bold text-black">
                      Rp {totalAmount.toLocaleString("id-ID")}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Tombol Buka Invoice */}
                    <button
                      type="button"
                      onClick={() => setSelectedInvoice(invoice)}
                      title="Lihat Invoice"
                      aria-label={`Lihat invoice ${invoice.invoiceNumber}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-black"
                    >
                      <Eye className="size-4" />
                      <span>Detail</span>
                    </button>

                    {/* Tombol Hapus Invoice */}
                    <button
                      type="button"
                      onClick={() => handleDeleteInvoice(invoice.invoiceNumber)}
                      title="Hapus Invoice"
                      aria-label={`Hapus invoice ${invoice.invoiceNumber}`}
                      className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white p-2.5 text-zinc-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>  
        {/* Single Full-Width Dialog outside the loop */}
        <Dialog
          open={!!selectedInvoice}
          onOpenChange={(isOpen) => !isOpen && setSelectedInvoice(null)}
        >
          <DialogContent className="h-[95vh] w-[96vw] sm:max-w-none overflow-y-auto bg-slate-100 p-0">
            <DialogTitle className="sr-only">Invoice Details</DialogTitle>

            {selectedInvoice && (
              <ElegantResponsiveInvoice
                invoice={selectedInvoice}
                onBack={() => setSelectedInvoice(null)}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </main>
  );
}

