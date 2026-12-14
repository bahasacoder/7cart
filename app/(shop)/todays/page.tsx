"use client";

import React, { useState } from "react";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  badge?: string;
  colors: string[];
  image: string;
  isFeatured?: boolean;
}

const products: Product[] = [
  {
    id: 1,
    name: "Headphone Nirkabel ANC Pro Studio",
    category: "Audio",
    price: 1850000,
    originalPrice: 2400000,
    rating: 4.9,
    reviews: 342,
    badge: "Terlaris",
    colors: ["#18181b", "#e4e4e7", "#2563eb"],
    image: "https://unsplash.com",
    isFeatured: true,
  },
  {
    id: 2,
    name: "Smartwatch Sport Titanium Series 5",
    category: "Wearable",
    price: 1299000,
    originalPrice: 1599000,
    rating: 4.8,
    reviews: 128,
    badge: "-19%",
    colors: ["#27272a", "#d97706"],
    image: "https://unsplash.com",
    isFeatured: false,
  },
  {
    id: 3,
    name: "Kamera Mirrorless Retro X100",
    category: "Fotografi",
    price: 8500000,
    rating: 5.0,
    reviews: 89,
    badge: "Baru",
    colors: ["#18181b", "#a1a1aa"],
    image: "https://unsplash.com",
  },
  {
    id: 4,
    name: "Sepatu Lari Ultralight CloudRun",
    category: "Olahraga",
    price: 749000,
    originalPrice: 999000,
    rating: 4.7,
    reviews: 215,
    badge: "-25%",
    colors: ["#ef4444", "#18181b", "#ffffff"],
    image: "https://unsplash.com",
  },
  {
    id: 5,
    name: "Kacamata Hitam Polarized Classic",
    category: "Aksesori",
    price: 320000,
    rating: 4.6,
    reviews: 64,
    colors: ["#18181b", "#78350f"],
    image: "https://unsplash.com",
  },
];

const formatRupiah = (angka: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka);
};

export default function ProductCatalogPage() {
  const [wishlist, setWishlist] = useState<number[]>([]);

  const toggleWishlist = (id: number) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header Halaman */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              Koleksi Pilihan
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
              Produk Unggulan Minggu Ini
            </h1>
          </div>
          <p className="text-sm text-zinc-500">
            Menampilkan {products.length} produk terbaik dengan gratis ongkir
          </p>
        </div>

        {/* BENTO GRID + PRODUCT LIST */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => {
            const isWishlisted = wishlist.includes(product.id);

            // VARIASI 1: KARTU BENTO UNGGULAN (Span 2 Kolom & 2 Baris di Desktop)
            if (product.isFeatured) {
              return (
                <article
                  key={product.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-zinc-900 p-6 text-white shadow-sm transition-all duration-300 hover:shadow-xl sm:col-span-2 lg:row-span-2"
                >
                  {/* Gambar Background dengan Overlay */}
                  <img
                    src={product.image}
                    alt={product.name}
                    className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-900/40 to-transparent" />

                  {/* Bagian Atas Kartu Bento */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded-full bg-blue-600 px-3.5 py-1 text-xs font-semibold tracking-wide text-white">
                      {product.badge} • Pilihan Editor
                    </span>
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Simpan ke wishlist"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md transition hover:bg-white/30"
                    >
                      <span className="text-lg">
                        {isWishlisted ? "❤️" : "🤍"}
                      </span>
                    </button>
                  </div>

                  {/* Bagian Bawah Kartu Bento */}
                  <div className="relative z-10 mt-36 sm:mt-48">
                    <p className="text-xs font-medium uppercase tracking-wider text-zinc-300">
                      {product.category} • ★ {product.rating} ({product.reviews} ulasan)
                    </p>
                    <h2 className="mt-1.5 text-2xl font-bold leading-snug sm:text-3xl">
                      {product.name}
                    </h2>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        {product.originalPrice && (
                          <p className="text-sm text-zinc-400 line-through">
                            {formatRupiah(product.originalPrice)}
                          </p>
                        )}
                        <p className="text-2xl font-extrabold text-white">
                          {formatRupiah(product.price)}
                        </p>
                      </div>

                      <button className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 active:scale-95">
                        + Tambah ke Keranjang
                      </button>
                    </div>
                  </div>
                </article>
              );
            }

            // VARIASI 2: PRODUCT CARD STANDAR
            return (
              <article
                key={product.id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div>
                  {/* Container Gambar Rasio 1:1 */}
                  <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-zinc-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Badge Diskon / Status */}
                    {product.badge && (
                      <span className="absolute left-3 top-3 rounded-lg bg-zinc-900/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                        {product.badge}
                      </span>
                    )}

                    {/* Tombol Wishlist */}
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      aria-label="Simpan ke wishlist"
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition hover:scale-110"
                    >
                      <span className="text-sm">
                        {isWishlisted ? "❤️" : "🤍"}
                      </span>
                    </button>
                  </div>

                  {/* Detail Produk */}
                  <div className="mt-3.5 px-1">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span>{product.category}</span>
                      <span className="font-medium text-amber-600">
                        ★ {product.rating}{" "}
                        <span className="text-zinc-400">({product.reviews})</span>
                      </span>
                    </div>

                    <h3 className="mt-1 line-clamp-2 text-base font-semibold text-zinc-900 group-hover:text-blue-600">
                      <a href={`#product-${product.id}`}>{product.name}</a>
                    </h3>

                    {/* Pilihan Warna (Color Swatches) */}
                    <div className="mt-2.5 flex items-center gap-1.5">
                      {product.colors.map((hex, index) => (
                        <span
                          key={index}
                          style={{ backgroundColor: hex }}
                          className="h-3.5 w-3.5 rounded-full border border-zinc-300"
                          title={`Warna ${index + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                 {/* Harga & Tombol Aksi */}
                <div className="mt-4 flex items-end justify-between border-t border-zinc-100 px-1 pt-3">
                  <div>
                    {product.originalPrice ? (
                      <p className="text-xs text-zinc-400 line-through">
                        {formatRupiah(product.originalPrice)}
                      </p>
                    ) : (
                      <p className="text-xs text-transparent select-none">-</p>
                    )}
                    <p className="text-base font-bold text-zinc-900">
                      {formatRupiah(product.price)}
                    </p>
                  </div>

                  <button
                    aria-label={`Tambah ${product.name} ke keranjang`}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-white transition hover:bg-blue-600 active:scale-95"
                  >
                    <svg
                      xmlns="http://w3.org"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="h-5 w-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                  </button>
                </div>
              </article>
            );
          })}

          {/* VARIASI 3: KARTU PROMO / BANNER BENTO (Span 2 Kolom di Bagian Bawah) */}
          <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-sm sm:col-span-2 lg:flex-row lg:items-center">
            <div className="max-w-md">
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
                Promo Akhir Pekan
              </span>
              <h3 className="mt-3 text-xl font-bold sm:text-2xl">
                Diskon Ekstra Rp150.000 untuk Pembelian Bundling
              </h3>
              <p className="mt-1.5 text-sm text-blue-100">
                Gunakan kode{" "}
                <strong className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-white">
                  BENTO150
                </strong>{" "}
                saat checkout.
              </p>
            </div>

            <div className="mt-5 shrink-0 lg:mt-0">
              <button className="w-full rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 active:scale-95 sm:w-auto">
                Klaim Voucher
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
