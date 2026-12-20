
"use client";

import React, { useState } from "react";
import { useDispatch } from "react-redux";
// Adjust these import paths to match your project structure
import { addItemToCart } from "@/lib/features/cart/cartSlice";
import { useAppSelector, useAppDispatch } from '@/lib/hooks';

interface Product {
  id: number;
  idProduct?: string;
  idSeller?: string;
  idItem?: string;
  namaItem?: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  nilaiDiskon?: number;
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
    idProduct: "prod-1",
    idSeller: "seller-default",
    idItem: "item-1",
    namaItem: "AKA 1.2 Kg",
    name: "Ayam Kampung 1.2 Kg",
    category: "ayam, aka",
    price: 65000,
    originalPrice: 80000,
    nilaiDiskon: 15000,
    rating: 4.9,
    reviews: 342,
    badge: "Terlaris",
    colors: ["#18181b", "#e4e4e7", "#2563eb"],
    image:"https://res.cloudinary.com/dv31qjkfz/image/upload/v1797656321/IMG20261219095247.jpg",
    isFeatured: true,
  },
  {
    id: 2,
    idProduct: "prod-2",
    idSeller: "seller-default",
    idItem: "item-2",
    namaItem: "Indukan Betina AKA",
    name: "Indukan Betina AKA",
    category: "indukan",
    price: 60000,
    originalPrice: 80000,
    nilaiDiskon: 20000,
    rating: 4.8,
    reviews: 128,
    badge: "-25%",
    colors: ["#27272a", "#d97706"],
    image: "https://res.cloudinary.com/dv31qjkfz/image/upload/v1797773372/IMG20261220055843.jpg",
    isFeatured: false,
  },
  {
    id: 3,
    idProduct: "prod-3",
    idSeller: "seller-default",
    idItem: "item-3",
    namaItem: "Ayam Jantan",
    name: "Anakan Jantan AKA",
    category: "Anakan",
    price: 8500000,
    rating: 5.0,
    reviews: 89,
    badge: "Baru",
    colors: ["#18181b", "#a1a1aa"],
    image: "https://res.cloudinary.com/dv31qjkfz/image/upload/v1797656226/IMG20261219095252.jpg",
  },
  {
    id: 4,
    idProduct: "prod-4",
    idSeller: "seller-default",
    idItem: "item-4",
    namaItem: "Calon Indukan",
    name: "Calon Indukan AKA",
    category: "indukan",
    price: 70000,
    originalPrice: 90000,
    nilaiDiskon: 20000,
    rating: 4.7,
    reviews: 215,
    badge: "-27%",
    colors: ["#ef4444", "#18181b", "#ffffff"],
    image: "https://res.cloudinary.com/dv31qjkfz/image/upload/v1797773367/IMG20261220055838.jpg",
  },
  {
    id: 5,
    idProduct: "prod-5",
    idSeller: "seller-default",
    idItem: "item-5",
    namaItem: "Anakan Putih",
    name: "Anakan Putih AKA",
    category: "anakan",
    price: 50000,
    rating: 4.6,
    reviews: 64,
    colors: ["#18181b", "#78350f"],
    image: "https://res.cloudinary.com/dv31qjkfz/image/upload/v1797773375/IMG20261220055936.jpg",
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
  const dispatch = useAppDispatch();
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [addedId, setAddedId] = useState<number | null>(null);

  const toggleWishlist = (id: number) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleShare = async (product: Product) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#product-${product.id}`;
    const shareData = {
      title: product.name,
      text: `Lihat ${product.name} hanya ${formatRupiah(product.price)}!`,
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled share
      }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(product.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleAddToCart = (product: Product, qtyToAdd = 1) => {
    const idSeller = product.idSeller ?? "seller-default";
    const idProduct = product.idProduct ?? String(product.id);
    const idItem = product.idItem ?? `item-${product.id}`;
    const namaItem = product.namaItem ?? "Default";
    const newIdList = `${idProduct}-${idItem}-${Date.now()}`;

    const hargaItemNum = product.originalPrice ?? product.price;
    const finalPrice = product.price;
    const discountAmount = Math.max(0, hargaItemNum - finalPrice);

    const cartPayload = {
      id: newIdList,
      idList: newIdList,
      idSeller,
      idProduct,
      idItem,
      productName: `${product.name} (${namaItem})`,
      productImage: product.image,
      hargaItem: hargaItemNum,
      hargaDiskon: discountAmount,
      nilaiDiskon: product.nilaiDiskon ?? discountAmount,
      quantity: qtyToAdd,
      totalHargaItem: hargaItemNum * qtyToAdd,
      hargaList: finalPrice * qtyToAdd,
    } as unknown as Parameters<typeof addItemToCart>[0];

    dispatch(addItemToCart(cartPayload));

    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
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
            const isCopied = copiedId === product.id;
            const isAdded = addedId === product.id;

            // VARIASI 1: KARTU BENTO UNGGULAN (Span 2 Kolom & 2 Baris di Desktop)
            if (product.isFeatured) {
              return (
                <article
                  key={product.id}
                  id={`product-${product.id}`}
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

                    <div className="flex items-center gap-2">
                      {/* Tombol Share */}
                      <button
                        onClick={() => handleShare(product)}
                        aria-label="Bagikan produk"
                        title="Bagikan produk"
                        className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/15 px-3 text-white backdrop-blur-md transition hover:bg-white/30"
                      >
                        {isCopied ? (
                          <span className="text-xs font-medium text-emerald-300">
                            Tersalin!
                          </span>
                        ) : (
                          <svg
                            xmlns="http://w3.org"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            className="h-4 w-4"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z"
                            />
                          </svg>
                        )}
                      </button>

                      {/* Tombol Wishlist */}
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
                id={`product-${product.id}`}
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

                                        {/* Tombol Aksi Kanan Atas (Share + Wishlist) */}
                    <div className="absolute right-3 top-3 flex flex-col gap-2">
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        aria-label="Simpan ke wishlist"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition hover:scale-110"
                      >
                        <span className="text-sm">
                          {isWishlisted ? "❤️" : "🤍"}
                        </span>
                      </button>

                      <button
                        onClick={() => handleShare(product)}
                        aria-label="Bagikan produk"
                        title="Bagikan produk"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-sm backdrop-blur-sm transition hover:scale-110 hover:text-blue-600"
                      >
                        {isCopied ? (
                          <span className="text-xs font-bold text-emerald-600">
                            ✓
                          </span>
                        ) : (
                          <svg
                            xmlns="http://w3.org"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            className="h-4 w-4"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z"
                            />
                          </svg>
                        )}
                      </button>
                    </div>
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

