"use client";

import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addItemToCart } from "@/lib/features/cart/cartSlice";
import {
  removeItemFromWishlist,
  clearWishlist,
  setWishlistItems,
  WishlistItem,
} from "@/lib/features/wishlist/wishlistSlice";
import { generateCartId, formatRupiah } from "@/lib/functions/generalApp";
import {
  Heart,
  Trash2,
  ShoppingCart,
  Check,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

interface RootState {
  wishlist?: {
    items: WishlistItem[];
    totalItems: number;
  };
}

export default function WishlistPage() {
  const dispatch = useDispatch();
  const wishlistItems = useSelector(
    (state: RootState) => state.wishlist?.items ?? []
  );

  const [movedId, setMovedId] = useState<string | number | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate wishlist from localStorage hanya sekali saat komponen pertama kali dimuat
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("wishlist_items");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          dispatch(setWishlistItems(parsed));
        }
      }
    } catch (err) {
      console.error("Failed to load wishlist from localStorage:", err);
    } finally {
      setIsHydrated(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRemoveItem = (item: WishlistItem) => {
    const targetId = item.idList ?? item.id;
    if (targetId !== undefined && targetId !== null) {
      dispatch(removeItemFromWishlist(targetId));
    }
  };

  const handleMoveToCart = (item: WishlistItem) => {
    const isOutOfStock = item.stock !== undefined && item.stock <= 0;
    if (isOutOfStock) return;

    const newIdList = generateCartId("LIST");
    const qty = 1;
    const hargaItemNum = Number(item.hargaItem) || 0;
    const discountAmount = Number(item.hargaDiskon) || 0;
    const finalPrice =
      discountAmount > 0 && discountAmount < hargaItemNum
        ? hargaItemNum - discountAmount
        : hargaItemNum;

    const cartPayload = {
      id: newIdList,
      idList: newIdList,
      idSeller: item.idSeller ?? "",
      idPaket: item.idPaket ?? item.id,
      productName: item.productName ?? "Produk Wishlist",
      productImage: item.productImage ?? "/images/placeholder.jpg",
      hargaItem: hargaItemNum,
      hargaDiskon: discountAmount,
      nilaiDiskon: item.nilaiDiskon ?? 0,
      quantity: qty,
      stock: item.stock ?? 99,
      totalHargaItem: hargaItemNum * qty,
      hargaList: finalPrice * qty,
    } as unknown as Parameters<typeof addItemToCart>[0];

    // 1. Tambahkan ke keranjang
    dispatch(addItemToCart(cartPayload));

    // 2. Tampilkan animasi konfirmasi, lalu hapus dari wishlist
    const targetId = item.idList ?? item.id;
    setMovedId(targetId);

    setTimeout(() => {
      if (targetId !== undefined && targetId !== null) {
        dispatch(removeItemFromWishlist(targetId));
      }
      setMovedId((prev) => (prev === targetId ? null : prev));
    }, 900);
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen w-full bg-white px-4 py-12">
        <div className="mx-auto max-w-7xl animate-pulse space-y-8">
          <div className="h-40 rounded-2xl bg-zinc-100" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 rounded-2xl bg-zinc-100" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white text-zinc-950 selection:bg-zinc-950 selection:text-white">
      <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        {/* Header Banner */}
        <header className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-6 sm:flex-row sm:items-center sm:p-10">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1 text-xs font-medium tracking-wide text-zinc-900 shadow-sm">
              <Heart className="size-3.5 fill-zinc-950 text-zinc-950" />
              <span>Daftar Keinginan</span>
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-zinc-950 md:text-4xl">
              Wishlist Produk Pasar Bone
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-600 md:text-base">
              Simpan kurasi produk favorit Anda di sini untuk memudahkan pembelian di lain waktu.
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <a
              href="/products"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-900 transition hover:border-zinc-950 hover:bg-zinc-50 sm:flex-initial"
            >
              <ArrowLeft className="size-4" />
              Lanjut Belanja
            </a>

            {wishlistItems.length > 0 && (
              <button
                type="button"
                onClick={() => dispatch(clearWishlist())}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white sm:flex-initial"
              >
                <Trash2 className="size-4" />
                Hapus Semua
              </button>
            )}
          </div>
        </header>

        {/* Empty State */}
        {wishlistItems.length === 0 ? (
          <section className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-24 text-center">
            <div className="flex size-16 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-950 shadow-sm">
              <Heart className="size-7 stroke-[1.5]" />
            </div>
            <h2 className="mt-6 font-serif text-2xl font-semibold tracking-tight text-zinc-950">
              Wishlist Anda masih kosong
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
              Jelajahi koleksi produk unggulan Pasar Bone dan ketuk ikon hati pada produk yang Anda sukai untuk menyimpannya di sini.
            </p>
            <a
              href="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-8 py-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800 active:scale-95"
            >
              <Sparkles className="size-4" />
              Jelajahi Produk
            </a>
          </section>
        ) : (
          /* Wishlist Grid */
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <p className="text-sm text-zinc-600">
                Menampilkan{" "}
                <span className="font-semibold text-zinc-950">
                  {wishlistItems.length}
                </span>{" "}
                produk tersimpan
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {wishlistItems.map((item, idx) => {
                const itemKey = item.idList ?? item.id ?? idx;
                const basePrice = Number(item.hargaItem) || 0;
                const discountAmount = Number(item.hargaDiskon) || 0;
                const finalPrice =
                  discountAmount > 0 && discountAmount < basePrice
                    ? basePrice - discountAmount
                    : basePrice;

                const isOutOfStock = item.stock !== undefined && item.stock <= 0;
                const isMoved = movedId === itemKey;

                return (
                  <article
                    key={itemKey}
                    className="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-300 hover:border-zinc-950 hover:shadow-lg"
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-zinc-100">
                      <img
                        src={item.productImage || "/images/placeholder.jpg"}
                        alt={item.productName || "Wishlist Item"}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item)}
                        title="Hapus dari Wishlist"
                        aria-label="Hapus dari Wishlist"
                        className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full border border-zinc-200/80 bg-white/95 text-zinc-700 shadow-sm backdrop-blur-sm transition hover:scale-105 hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                      
                  {item.tanggalWishlist && (
                    <span className="absolute bottom-3 left-3 rounded-md bg-zinc-950/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-xs">
                      Disimpan: {item.tanggalWishlist}
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5">
                  <div className="min-w-0 space-y-1.5">
                    <h3 className="line-clamp-2 text-base font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-zinc-700">
                      {item.productName || "Produk Tanpa Nama"}
                    </h3>
                    {item.stock !== undefined && (
                      <p className="text-xs text-zinc-500">
                        Sisa stok: <span className="font-medium text-zinc-800">{item.stock}</span>
                      </p>
                    )}
                  </div>

                  {/* Footer: Price & Move to Cart */}
                  <div className="space-y-4 border-t border-zinc-100 pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        {discountAmount > 0 && discountAmount < basePrice && (
                          <p className="text-xs text-zinc-400 line-through">
                            {formatRupiah(basePrice)}
                          </p>
                        )}
                        <p className="text-lg font-bold tracking-tight text-zinc-950">
                          {formatRupiah(finalPrice)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleMoveToCart(item)}
                      disabled={isOutOfStock || isMoved}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                        isOutOfStock
                          ? "cursor-not-allowed border border-zinc-200 bg-zinc-100 text-zinc-400"
                          : isMoved
                          ? "border border-zinc-950 bg-white text-zinc-950 shadow-2xs"
                          : "cursor-pointer bg-zinc-950 text-white hover:bg-zinc-800 active:scale-95"
                      }`}
                    >
                      {isOutOfStock ? (
                        <span>Stok Habis</span>
                      ) : isMoved ? (
                        <>
                          <Check className="size-4" />
                          <span>Dipindah ke Keranjang</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="size-4" />
                          <span>Pindah ke Keranjang</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    )}
  </div>
</div>

  );
}
