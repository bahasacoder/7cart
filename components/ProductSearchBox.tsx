"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import productsData from "@/data/products.json";
import type { Product } from "@/types/product";

const PRODUCTS_DATA: Product[] = Array.isArray(productsData)
  ? (productsData as Product[])
  : ((productsData as { products?: Product[] }).products ?? []);

interface ProductSearchBoxProps {
  placeholder?: string;
  className?: string;
  showInstantResults?: boolean;
}

const formatRupiah = (angka: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka);

export default function ProductSearchBox({
  placeholder = "Cari ayam kampung, DOC, telur...",
  className = "",
  showInstantResults = true,
}: ProductSearchBoxProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Tutup dropdown saat klik di luar area search box
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter cepat maksimal 5 produk untuk dropdown preview
  const suggestions = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q || !showInstantResults) return [];

    return PRODUCTS_DATA.filter(
      (p) =>
        p.productName.toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q)) ||
        p.productItems.some((item) => item.namaItem.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [query, showInstantResults]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <input
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          aria-label="Cari produk"
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-4 pr-20 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Hapus kata kunci"
            className="absolute right-12 px-1.5 py-1 text-xs text-slate-400 hover:text-slate-700"
          >
            ✕
          </button>
        )}

        <button
          type="submit"
          aria-label="Submit pencarian"
          className="absolute right-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 transition-colors"
        >
          Cari
        </button>
      </form>

      {/* Dropdown Hasil Instan */}
      {isOpen && query.trim().length > 0 && showInstantResults && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {suggestions.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500">
              Tidak ada produk yang cocok dengan &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {suggestions.map((product) => {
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
                      href={`/product/detail?slug=${encodeURIComponent(
                        product.productSlug
                      )}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 hover:bg-amber-50/60 transition-colors"
                    >
                      <img
                        src={product.productImages[0]}
                        alt={product.productName}
                        className="h-10 w-10 rounded-lg object-cover bg-slate-100 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {product.productName}
                        </p>
                        <p className="text-xs text-amber-700 font-medium">
                          Mulai {formatRupiah(minPrice)}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}

              <li>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full bg-slate-50 py-2.5 text-center text-xs font-semibold text-amber-700 hover:bg-slate-100"
                >
                  Lihat semua hasil untuk &ldquo;{query}&rdquo; →
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
