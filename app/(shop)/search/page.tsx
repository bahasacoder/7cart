"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import databaseData from "@/data/database.json";
import { PRODUCTS_DATA, Product } from "./products";
// const PRODUCTS_DATA: Product[] = (databaseData.products ?? []) as Product[];

// Helper: Fisher-Yates shuffle (does not mutate original array)
function shuffleArray<T>(array: T[]): T[] {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const formatRupiah = (angka: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka);

function SearchProductContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>("semua");

  // Ambil daftar kategori unik dari database produk
  const categories = useMemo(() => {
    const allCats = PRODUCTS_DATA.flatMap((p) => p.categories);
    return ["semua", ...Array.from(new Set(allCats))];
  }, []);

  // Filter produk berdasarkan kata kunci & kategori
  const filteredProducts = useMemo(() => {
    const q = query.toLowerCase().trim();

    return PRODUCTS_DATA.filter((product) => {
      const matchCategory =
        selectedCategory === "semua" ||
        product.categories.includes(selectedCategory);

      if (!q) return matchCategory;

      const matchName = product.productName.toLowerCase().includes(q);
      const matchDesc = product.descriptions.toLowerCase().includes(q);
      const matchTeaser = product.teaser.toLowerCase().includes(q);
      const matchVariant = product.productItems.some((item) =>
        item.namaItem.toLowerCase().includes(q)
      );

      return matchCategory && (matchName || matchDesc || matchTeaser || matchVariant);
    });
  }, [query, selectedCategory]);

  // 1. Initialize with unshuffled list so SSR matches first client render
  const [randomProducts, setRandomProducts] = useState(filteredProducts);

  // 2. Shuffle on the client whenever filteredProducts updates
  useEffect(() => {
    setRandomProducts(shuffleArray(filteredProducts));
  }, [filteredProducts]);

  // Sinkronkan input dengan query parameter URL (?q=...)
  const handleSearchChange = (value: string) => {
    setQuery(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) {
      params.set("q", value);
    } else {
      params.delete("q");
    }
    router.replace(`/search?${params.toString()}`, { scroll: false });
  };

  // Hitung rentang harga terendah pada varian produk
  const getStartingPrice = (product: Product) => {
    if (!product.productItems.length) return 0;
    const prices = product.productItems.map(
      (item) => item.hargaItem - item.hargaDiskon
    );
    return Math.min(...prices);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header & Input Pencarian */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h1 className="text-2xl font-bold text-slate-900">Cari Produk</h1>
            <span className="text-sm text-slate-500">
              Menampilkan <strong>{filteredProducts.length}</strong> produk
            </span>
          </div>

          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Cari ayam pejantan, DOC, telur, indukan..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-4 pr-12 text-slate-900 placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-600/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200 hover:text-slate-800"
              >
                Hapus
              </button>
            )}
          </div>

          {/* Filter Kategori */}
          <div className="flex flex-wrap gap-2 pt-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                  selectedCategory === cat
                    ? "bg-amber-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Hasil Pencarian */}
        {randomProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <p className="text-lg font-semibold text-slate-800">
              Produk &ldquo;{query}&rdquo; tidak ditemukan
            </p>
            <p className="text-sm text-slate-500">
              Coba gunakan kata kunci lain atau ubah filter kategori di atas.
            </p>
            <button
              type="button"
              onClick={() => {
                handleSearchChange("");
                setSelectedCategory("semua");
              }}
              className="mt-2 inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {randomProducts.map((product) => {
              const startingPrice = getStartingPrice(product);
              const totalStock = product.productItems.reduce(
                (acc, item) => acc + item.stokItem,
                0
              );

              return (
                <div
                  key={product.idProduct}
                  className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={product.productImages[0]}
                      alt={product.productName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="absolute top-3 right-3 rounded-full bg-white/90 backdrop-blur px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                      Stok: {totalStock} {product.satuan || "pcs"}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {product.categories.map((cat) => (
                          <span
                            key={cat}
                            className="text-[11px] font-medium uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                      <Link
                        href={`/products/${product.productSlug}`}
                        className="group/title inline-block"
                      >
                        <h2 className="text-lg font-bold text-slate-900 transition-colors duration-200 group-hover/title:text-blue-600 transition-colors">
                          {product.productName}
                        </h2>
                      </Link>


                      <p className="text-sm text-slate-600 line-clamp-2">
                        {product.descriptions}
                      </p>

                      {/* Daftar Varian Singkat */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {product.productItems.map((variant) => (
                          <span
                            key={variant.idItem}
                            className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200"
                          >
                            {variant.namaItem}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-400">Mulai dari</p>
                        <p className="text-base font-bold text-amber-700">
                          {formatRupiah(startingPrice)}
                        </p>
                      </div>

                      <Link
                        href={`/products/${encodeURIComponent(product.productSlug)}`}
                        className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
                      >
                        Lihat Detail
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
          Memuat halaman pencarian...
        </div>
      }
    >
      <SearchProductContent />
    </Suspense>
  );
}
