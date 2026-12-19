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
  wishlist: {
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

  // Hydrate wishlist from localStorage on client mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("wishlist_items");
        if (saved && wishlistItems.length === 0) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            dispatch(setWishlistItems(parsed));
          }
        }
      } catch (err) {
        console.error("Failed to load wishlist from localStorage:", err);
      }
    }
    setIsHydrated(true);
  }, [dispatch, wishlistItems.length]);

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

    // 1. Add to cart
    dispatch(addItemToCart(cartPayload));

    // 2. Show feedback animation, then remove from wishlist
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
    return null;
  }

  return (
    <div className="min-h-screen w-full bg-[#FAF8F5] text-[#2C2621]">
      <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-8 md:p-12">
        {/* Header Banner */}
        <header className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#E5DEC9] bg-[#F2EDE4] px-6 py-10 text-center sm:flex-row sm:px-10 sm:text-left">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DCD3C1] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#A65E46]">
              <Heart className="size-3.5 fill-[#A65E46]" />
              <span>Daftar Keinginan Anda</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-[#2C2621] md:text-4xl">
              Wishlist Produk Pasar Bone
            </h1>
            <p className="max-w-xl text-sm text-[#6E655D] md:text-base">
              Simpan produk organik dan favorit Anda di sini untuk dibeli kapan
              saja.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/products"
              className="inline-flex items-center gap-2 rounded-full border border-[#DCD3C1] bg-[#FAF8F5] px-5 py-2.5 text-sm font-medium text-[#2C2621] transition hover:border-[#A65E46] hover:text-[#A65E46]"
            >
              <ArrowLeft className="size-4" />
              Lanjut Belanja
            </a>

            {wishlistItems.length > 0 && (
              <button
                type="button"
                onClick={() => dispatch(clearWishlist())}
                className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
              >
                <Trash2 className="size-4" />
                Hapus Semua
              </button>
            )}
          </div>
        </header>

        {/* Empty State */}
        {wishlistItems.length === 0 ? (
          <section className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DCD3C1] bg-[#F2EDE4]/50 px-6 py-20 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-[#E6DDD0] text-[#A65E46]">
              <Heart className="size-8" />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-[#2C2621]">
              Wishlist Anda masih kosong
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6E655D]">
              Jelajahi koleksi produk unggulan Pasar Bone dan ketuk ikon hati
              pada produk yang Anda sukai untuk menyimpannya di sini.
            </p>
            <a
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#A65E46] px-7 py-3 text-sm font-semibold text-[#FAF8F5] shadow-xs transition hover:bg-[#8E4D37]"
            >
              <Sparkles className="size-4" />
              Jelajahi Produk
            </a>
          </section>
        ) : (
          /* Wishlist Grid */
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-4">
              <p className="text-sm font-medium text-[#6E655D]">
                Menampilkan{" "}
                <span className="font-bold text-[#2C2621]">
                  {wishlistItems.length}
                </span>{" "}
                produk tersimpan
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {wishlistItems.map((item, idx) => {
                const itemKey = item.idList ?? item.id ?? idx;
                const basePrice = Number(item.hargaItem) || 0;
                const discountAmount = Number(item.hargaDiskon) || 0;
                const finalPrice =
                  discountAmount > 0 && discountAmount < basePrice
                    ? basePrice - discountAmount
                    : basePrice;

                const isOutOfStock =
                  item.stock !== undefined && item.stock <= 0;
                const isMoved = movedId === itemKey;

                return (
                  <article
                    key={itemKey}
                    className="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white shadow-xs transition-all duration-300 hover:border-[#A65E46]/50 hover:shadow-md"
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F2EDE4]">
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
                        className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-[#FAF8F5]/90 text-rose-600 shadow-xs backdrop-blur-xs transition hover:scale-105 hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="size-4" />
                      </button>

                      {item.tanggalWishlist && (
                        <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                          Disimpan: {item.tanggalWishlist}
                        </span>
                      )}
                    </div>

                                        {/* Body */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4">
                      <div className="min-w-0 space-y-1.5">
                        <h3 className="line-clamp-2 text-base font-semibold text-[#2C2621] transition-colors group-hover:text-[#A65E46]">
                          {item.productName || "Produk Tanpa Nama"}
                        </h3>
                        {item.stock !== undefined && (
                          <p className="text-xs text-[#6E655D]">
                            Sisa stok: {item.stock}
                          </p>
                        )}
                      </div>

                      {/* Footer: Price & Move to Cart */}
                      <div className="space-y-3 border-t border-[#E5DEC9] pt-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            {discountAmount > 0 && discountAmount < basePrice && (
                              <p className="text-xs text-[#8C8278] line-through">
                                {formatRupiah(basePrice)}
                              </p>
                            )}
                            <p className="text-base font-bold text-[#2C2621]">
                              {formatRupiah(finalPrice)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleMoveToCart(item)}
                          disabled={isOutOfStock || isMoved}
                          className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                            isOutOfStock
                              ? "cursor-not-allowed bg-[#F2EDE4] text-[#8C8278]"
                              : isMoved
                              ? "bg-[#5C6B57] text-[#FAF8F5] shadow-xs"
                              : "cursor-pointer bg-[#2C2621] text-[#FAF8F5] hover:bg-[#A65E46] active:scale-95"
                          }`}
                        >
                          {isOutOfStock ? (
                            <span>Stok Habis</span>
                          ) : isMoved ? (
                            <>
                              <Check className="size-4 animate-bounce" />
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

