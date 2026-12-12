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


export default function InvoicesPage() {
  const invoiceItems = useAppSelector((state) => state.invoice.items) ?? [];

  const [isMounted, setIsMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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

  // Tampilan Detail Invoice (saat salah satu invoice diklik)
  if (selectedInvoice) {
    return (
      <main className="min-h-screen bg-zinc-50 pt-20 pb-12">
        <div className="mx-auto mb-4 flex max-w-4xl items-center justify-between px-4 print:hidden">
          <button
            type="button"
            onClick={() => setSelectedInvoice(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:border-black"
          >
            <ArrowLeft className="size-4" />
            Kembali ke Daftar Invoice
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
          >
            <Printer className="size-4" />
            Cetak / Unduh PDF
          </button>
        </div>

        {/* Render template invoice Anda dengan data invoice yang dipilih */}
        <ElegantResponsiveInvoice invoice={selectedInvoice} />
      </main>
    );
  }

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
        {filteredInvoices.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
              <FileText className="size-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-black">
              Belum ada invoice ditemukan
            </h3>
            <p className="mt-1 max-w-sm text-sm text-zinc-500">
              {searchQuery
                ? "Tidak ada invoice yang cocok dengan kata kunci pencarian Anda."
                : "Anda belum memiliki riwayat transaksi. Mulai belanja untuk membuat pesanan pertama Anda."}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("ALL");
                }}
                className="mt-4 rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-black hover:border-black"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredInvoices.map((invoice: any, index: number) => {
              const totalItems = Array.isArray(invoice.items)
                ? invoice.items.reduce(
                    (sum: number, item: any) => sum + Number(item.quantity ?? 1),
                    0
                  )
                : 0;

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
                      <span className="font-mono text-sm font-bold text-black">
                        {invoice.invoiceNumber || `INV-00${index + 1}`}
                      </span>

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
                        {invoice.createdAt ||
                          invoice.date ||
                          new Date().toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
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
                      {totalItems > 0 && (
                        <>
                          <span>•</span>
                          <span>
                            {totalItems} item{totalItems > 1 ? "s" : ""}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <span className="text-sm font-semibold text-black">
                      Rp {totalAmount.toLocaleString("id-ID")}
                    </span> 
                  </div>
                </div>
              );
            })}
          </div>
        )}  
      </div>
    </main>
  );
}

