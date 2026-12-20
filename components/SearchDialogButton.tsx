"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import productsData from "@/data/products.json";
import type { Product } from "@/types/product";

const PRODUCTS_DATA: Product[] = Array.isArray(productsData)
  ? (productsData as Product[])
  : ((productsData as { products?: Product[] }).products ?? []);

const formatRupiah = (angka: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka);

export default function SearchDialogButton() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Fokus otomatis ke input saat dialog dibuka
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = "hidden";
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
      };
    }
  }, [isOpen]);

  // Shortcut keyboard: Ctrl+K / Cmd+K untuk buka, Esc untuk tutup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Filter cepat maksimal 6 produk di dalam dialog
  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return PRODUCTS_DATA.slice(0, 4); // Tampilkan produk populer saat kosong

    return PRODUCTS_DATA.filter(
      (p) =>
        p.productName.toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q)) ||
        p.productItems.some((item) => item.namaItem.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    const trimmed = query.trim();
    router.push(
      trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search"
    );
  };

  return (
    <>
      {/* Tombol Ikon di Header */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buka pencarian produk"
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/80 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:border-blue-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
      >
        {/* Ikon Kaca Pembesar (SVG) */}
        <svg
          xmlns="http://w3.org"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
          />
        </svg>
        <span className="hidden md:inline text-xs text-slate-400">
          Cari produk...
        </span>
        <kbd className="hidden lg:inline-block rounded bg-white dark:bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 border border-slate-200 dark:border-slate-700">
          Ctrl K
        </kbd>
      </button>

      {/* Modal Dialog Pencarian */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dialog pencarian produk"
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 backdrop-blur-sm p-4 pt-16 sm:pt-24"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Bar Input di Dalam Dialog */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center border-b border-slate-200 dark:border-slate-800 px-4"
            >
              <svg
                xmlns="http://w3.org"
                className="h-5 w-5 text-slate-400 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                />
              </svg>

              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ketik nama produk (mis. Ayam Pejantan, DOC, Telur)..."
                className="w-full bg-transparent py-4 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="mr-2 rounded-md px-2 py-1 text-xs text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700"
                >
                  Hapus
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                ESC
              </button>
            </form>

            {/* Daftar Hasil Pencarian */}
            <div className="max-h-96 overflow-y-auto p-3">
              <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {query.trim() ? "Hasil Pencarian" : "Rekomendasi Produk"}
              </p>

              {results.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  Produk &ldquo;{query}&rdquo; tidak ditemukan.
                </div>
              ) : (
                <ul className="space-y-1">
                  {results.map((product) => {
                    const minPrice = product.productItems.length
                      ? Math.min(
                          ...product.productItems.map(
                            (i) => i.hargaItem - i.hargaDiskon
                          )
                        )
                      : 0;

                    return (
                      <li key={product.idProduct}>
                        <Link
                          href={`/products/${product.productSlug}`}
                          onClick={() => setIsOpen(false)}
                          className="group/item flex items-center gap-3 rounded-xl p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                        >
                          <img
                            src={product.productImages[0]}
                            alt={product.productName}
                            className="h-12 w-12 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100 transition-colors duration-200 group-hover/item:text-blue-400">
                              {product.productName}
                            </h3>
                            <p className="truncate text-xs text-slate-500">
                              {product.descriptions}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                              {formatRupiah(minPrice)}
                            </span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Dialog */}
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 px-4 py-3 text-xs text-slate-500">
              <span>Tekan Enter untuk melihat semua hasil</span>
              <button
                type="button"
                onClick={handleSubmit}
                className="font-semibold text-blue-500 hover:text-blue-400"
              >
                Buka Halaman Pencarian →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
