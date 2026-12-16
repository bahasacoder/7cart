"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Product } from "@/lib/types/product";

interface CategoryProductGridProps {
  products: Product[];
}

export default function CategoryProductGrid({
  products,
}: CategoryProductGridProps) {
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">(
    "default"
  );

  // Format angka ke Rupiah
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Hitung harga efektif (harga asli - diskon) terendah dari setiap varian produk
  const getMinEffectivePrice = (product: Product) => {
    if (!product.productItems || product.productItems.length === 0) return 0;
    return Math.min(
      ...product.productItems.map((item) => item.hargaItem - item.hargaDiskon)
    );
  };

  // Urutkan produk sesuai pilihan pengguna
  const sortedProducts = useMemo(() => {
    const cloned = [...products];
    if (sortBy === "price-asc") {
      return cloned.sort(
        (a, b) => getMinEffectivePrice(a) - getMinEffectivePrice(b)
      );
    }
    if (sortBy === "price-desc") {
      return cloned.sort(
        (a, b) => getMinEffectivePrice(b) - getMinEffectivePrice(a)
      );
    }
    return cloned;
  }, [products, sortBy]);

  return (
    <div>
      {/* Bar Kontrol & Sorting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <p className="text-sm text-slate-600">
          Total <span className="font-semibold text-slate-900">{products.length}</span> produk tersedia
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-slate-600">
            Urutkan:
          </label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "default" | "price-asc" | "price-desc")
            }
            className="bg-white border border-slate-200 text-slate-800 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="default">Paling Sesuai</option>
            <option value="price-asc">Harga: Terendah ke Tertinggi</option>
            <option value="price-desc">Harga: Tertinggi ke Terendah</option>
          </select>
        </div>
      </div>

      {/* Grid Kartu Produk */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sortedProducts.map((product) => {
          // Cari varian dengan harga terendah untuk ditampilkan di kartu
          const cheapestItem = [...product.productItems].sort(
            (a, b) => a.hargaItem - a.hargaDiskon - (b.hargaItem - b.hargaDiskon)
          )[0];

          const finalPrice = cheapestItem
            ? cheapestItem.hargaItem - cheapestItem.hargaDiskon
            : 0;
          const hasDiscount = cheapestItem && cheapestItem.hargaDiskon > 0;
          const maxDiscountPercent = Math.max(
            ...product.productItems.map((i) => i.nilaiDiskon || 0)
          );
          const isPremium = product.productItems.some((item) =>
            item.fitur?.includes("premium")
          );
          const totalStock = product.productItems.reduce(
            (acc, item) => acc + item.stokItem,
            0
          );

          return (
            <div
              key={product.idProduct}
              className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden"
            >
              {/* Gambar Produk */}
              <Link
                href={`/products/${product.productSlug}`}
                className="relative aspect-square w-full overflow-hidden bg-slate-100 block"
              >
                <img
                  src={product.productImages[0] || "/placeholder.jpg"}
                  alt={product.productName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Badge Atas Kiri */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  {isPremium && (
                    <span className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-amber-500 text-white rounded-md shadow-sm">
                      ★ Premium
                    </span>
                  )}
                  {maxDiscountPercent > 0 && (
                    <span className="px-2.5 py-1 text-[11px] font-bold bg-rose-600 text-white rounded-md shadow-sm">
                      Diskon s/d {maxDiscountPercent}%
                    </span>
                  )}
                </div>

                {/* Badge Stok */}
                {totalStock === 0 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="bg-white text-slate-900 text-xs font-bold px-3 py-1.5 rounded-full">
                      Stok Habis
                    </span>
                  </div>
                )}
              </Link>

              {/* Konten Kartu */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  {/* Tag Kategori */}
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {product.categories.map((cat) => (
                      <span
                        key={cat}
                        className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>

                  {/* Nama Produk */}
                  <Link href={`/products/${product.productSlug}`}>
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-emerald-600 transition line-clamp-1">
                      {product.productName}
                    </h2>
                  </Link>

                  {/* Teaser */}
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                    {product.teaser}
                  </p>
                </div>

                {/* Harga & Varian */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span>{product.productItems.length} Pilihan Varian</span>
                    <span>Stok: {totalStock}</span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-base sm:text-lg font-extrabold text-emerald-600">
                      {formatRupiah(finalPrice)}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatRupiah(cheapestItem.hargaItem)}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/p/${product.productSlug}`}
                    className="mt-3 w-full inline-flex justify-center items-center px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    Lihat Detail & Varian
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
