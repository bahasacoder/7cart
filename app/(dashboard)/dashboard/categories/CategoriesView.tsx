"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  LayoutGrid,
  PackageSearch,
  X,
  Tag,
  ExternalLink,
} from "lucide-react";
import categoriesJson from "@/data/categories.json";
import { useDashboard } from "@/app/(dashboard)/dashboard/DashboardContext";

interface Category {
  id: string;
  name: string;
  href: string;
  img: string;
}

const CATEGORIES_DATA: Category[] = categoriesJson.categories;

export default function CategoriesDashboarView() {
  // Pull global searchQuery from the same state wired to TopHeader
  const { searchQuery = "", setSearchQuery } = useDashboard();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedCategory(null);
      }
    }

    if (selectedCategory) {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCategory]);

  const filteredCategories = CATEGORIES_DATA.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <main className="min-h-screen bg-zinc-50 py-8 px-4 sm:px-6 lg:px-8 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider mb-1">
              <LayoutGrid className="w-4 h-4" />
              <span>Katalog Kategori</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              Jelajahi Semua Kategori
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
              Pilih kategori produk segar dan kebutuhan harian pilihan Anda.
            </p>
          </div>

          <Link
            href="/produk"
            className="text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300 text-sm font-medium inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            Lihat Semua Produk
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Result Count */}
        <div className="mt-5 mb-4 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span>
            Menampilkan{" "}
            <strong className="text-zinc-900 dark:text-zinc-200">
              {filteredCategories.length}
            </strong>{" "}
            dari {CATEGORIES_DATA.length} kategori
            {searchQuery && (
              <>
                {" "}
                untuk pencarian{" "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  &ldquo;{searchQuery}&rdquo;
                </strong>
              </>
            )}
          </span>
        </div>

        {/* Category Grid */}
        {filteredCategories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                onClick={() => setSelectedCategory(category)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedCategory(category);
                  }
                }}
                className="group cursor-pointer rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all duration-200 hover:border-emerald-500/50 hover:shadow-md overflow-hidden flex flex-col dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-emerald-400/50"
              >
                {/* Wide Banner Container */}
                <div className="relative w-full aspect-[16/7] bg-white p-3 flex items-center justify-center overflow-hidden border-b border-zinc-100 dark:border-zinc-800">
                  {!failedImages[category.id] ? (
                    <img
                      src={category.img}
                      alt={category.name}
                      onError={() => handleImageError(category.id)}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-zinc-400">
                      <PackageSearch className="w-8 h-8 mb-1 text-emerald-600/60" />
                      <span className="text-xs font-medium">{category.name}</span>
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="p-4 flex items-center justify-between bg-zinc-50/60 group-hover:bg-emerald-50/50 transition-colors dark:bg-zinc-900 dark:group-hover:bg-emerald-950/20">
                  <div>
                    <h2 className="text-sm font-semibold text-zinc-900 group-hover:text-emerald-600 transition-colors dark:text-zinc-100 dark:group-hover:text-emerald-400">
                      {category.name}
                    </h2>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      Lihat produk tersedia
                    </span>
                  </div>
                  <span className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-all dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:group-hover:bg-emerald-500 dark:group-hover:text-zinc-950 dark:group-hover:border-emerald-500">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (

          /* Empty Search State */
          <div className="text-center py-16 rounded-2xl border border-zinc-200 bg-white mt-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <PackageSearch className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Kategori tidak ditemukan
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Tidak ada kategori yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
            </p>
            {setSearchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-500 transition dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        )}
      </div>
      <>
        {/* Category Detail Dialog */}
        {selectedCategory && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
            onClick={() => setSelectedCategory(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-dialog-title"
          >
            <div
              className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white shadow-xl overflow-hidden dark:border-zinc-800 dark:bg-zinc-900"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Dialog Top Bar */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-medium text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                    <Tag className="w-3 h-3" />
                    ID: {selectedCategory.id}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  aria-label="Tutup dialog"
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Banner Preview */}
              <div className="w-full aspect-[16/7] bg-white p-4 flex items-center justify-center border-b border-zinc-200 dark:border-zinc-800">
                {!failedImages[selectedCategory.id] ? (
                  <img
                    src={selectedCategory.img}
                    alt={selectedCategory.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-zinc-400">
                    <PackageSearch className="w-10 h-10 mb-1.5 text-emerald-600/60" />
                    <span className="text-xs font-medium">{selectedCategory.name}</span>
                  </div>
                )}
              </div>

              {/* Category Details */}
              <div className="p-5 space-y-4">
                <div>
                  <h2
                    id="category-dialog-title"
                    className="text-lg font-bold text-zinc-900 dark:text-zinc-100"
                  >
                    {selectedCategory.name}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Jelajahi semua pilihan produk segar dan berkualitas dalam kategori{" "}
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      {selectedCategory.name}
                    </span>
                    .
                  </p>
                </div>

                {/* Metadata Box */}
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Category ID</span>
                    <span className="font-mono font-medium text-zinc-900 dark:text-zinc-200">
                      {selectedCategory.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="shrink-0 text-zinc-500 dark:text-zinc-400">Link Tujuan</span>
                    <span className="truncate font-mono text-emerald-600 dark:text-emerald-400">
                      {selectedCategory.href}
                    </span>
                  </div>
                </div>

                {/* Dialog Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="px-3.5 py-2 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Tutup
                  </button>
                  <Link
                    href={selectedCategory.href}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-500 transition dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  >
                    Buka Produk
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

      </>
    </main>
  );
}
