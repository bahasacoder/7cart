"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/lib/store";
import { addItemToCart } from "@/lib/features/cart/cartSlice";
import {
  addItemToWishlist,
  removeItemFromWishlist,
} from "@/lib/features/wishlist/wishlistSlice";
import { generateCartId, formatRupiah } from "@/lib/functions/generalApp";
import type { Product } from "@/types/product";
import productsData from "@/data/products.json";
import {
  ShoppingCart,
  Heart,
  Share2,
  Check,
  Minus,
  Plus,
  MessageCircle,
  ChevronRight,
  PackageCheck,
  X,
} from "lucide-react";

// Domain publik situs, dipakai untuk link bagikan & pesanan WhatsApp.
const SITE_URL = "https://pasarbone.com";

// Nomor WhatsApp toko (format internasional tanpa "+", mis. "6281234567890").
// Biarkan kosong agar WhatsApp meminta pembeli memilih kontak tujuan.
const STORE_WHATSAPP_NUMBER = "6285211190139";

export default function ProductSlugClient({ product }: { product: Product }) {
  const dispatch = useDispatch();
  const items = product.productItems ?? [];

  const [selectedIdItem, setSelectedIdItem] = useState<string>(
    items[0]?.idItem ?? "",
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const relatedProducts = useMemo(() => {
    const allProducts: Product[] = Array.isArray(productsData)
      ? (productsData as Product[])
      : ((productsData as { products?: Product[] }).products ?? []);

    const currentCats = new Set(
      (product.categories ?? []).map((c) => c.toLowerCase().trim()),
    );

    return allProducts
      .filter(
        (p) =>
          p.idProduct !== product.idProduct &&
          (p.categories ?? []).some((c) =>
            currentCats.has(c.toLowerCase().trim()),
          ),
      )
      .slice(0, 4);
  }, [product]);

  const activeItem = useMemo(
    () => items.find((i) => i.idItem === selectedIdItem) ?? items[0],
    [items, selectedIdItem],
  );

  const gallery = useMemo(() => {
    const variantImgs = activeItem?.imagesItem ?? [];
    const mainImgs = product.productImages ?? [];
    const merged = Array.from(new Set([...variantImgs, ...mainImgs])).filter(
      Boolean,
    );
    return merged.length > 0 ? merged : ["/images/placeholder.jpg"];
  }, [activeItem, product.productImages]);

  const basePrice = Number(activeItem?.hargaItem) || 0;
  const discountPercent = Number(activeItem?.nilaiDiskon) || 0;
  const fixedDiscount = Number(activeItem?.hargaDiskon) || 0;
  const discountAmount =
    fixedDiscount > 0 ? fixedDiscount : (basePrice * discountPercent) / 100;
  const finalPrice = Math.max(0, basePrice - discountAmount);
  const discountLabel =
    discountPercent > 0
      ? discountPercent
      : basePrice > 0 && discountAmount > 0
        ? Math.round((discountAmount / basePrice) * 100)
        : 0;
  const currentStock = activeItem?.stokItem ?? 99;
  const isOutOfStock = currentStock <= 0;

  const productPath = product.productSlug.startsWith("/")
    ? product.productSlug
    : `/${product.productSlug}`;
  const shareUrl = `${SITE_URL}${productPath}`;

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen]);

  const wishlistItems = useSelector(
    (state: RootState) => state.wishlist?.items ?? [],
  );

  const isWishlisted = wishlistItems.some(
    (w) =>
      w.id === product.idProduct ||
      (w as { idProduct?: string }).idProduct === product.idProduct ||
      w.id === activeItem?.idItem,
  );

  const handleSelectVariant = (idItem: string) => {
    setSelectedIdItem(idItem);
    setActiveImageIdx(0);
    setQuantity(1);
  };

  const handleToggleWishlist = () => {
    if (isWishlisted) {
      dispatch(removeItemFromWishlist(product.idProduct));
      return;
    }

    dispatch(
      addItemToWishlist({
        id: product.idProduct,
        idProduct: product.idProduct,
        idItem: activeItem?.idItem,
        productName: activeItem?.namaItem
          ? `${product.productName} (${activeItem.namaItem})`
          : product.productName,
        productSlug: product.productSlug,
        productImage: gallery[0],
        hargaItem: basePrice,
        hargaDiskon: discountAmount,
        nilaiDiskon: discountPercent,
        hargaAkhir: finalPrice,
      } as unknown as Parameters<typeof addItemToWishlist>[0]),
    );
  };

  const handleAddToCart = () => {
    if (!activeItem || isOutOfStock) return;

    const newIdList = generateCartId("LIST");
    const payload = {
      id: newIdList,
      idList: newIdList,
      idProduct: product.idProduct,
      idItem: activeItem.idItem,
      productName: `${product.productName} (${activeItem.namaItem})`,
      productImage: gallery[0],
      hargaItem: basePrice,
      hargaDiskon: discountAmount,
      nilaiDiskon: discountPercent,
      quantity,
      totalHargaItem: basePrice * quantity,
      hargaList: finalPrice * quantity,
    } as unknown as Parameters<typeof addItemToCart>[0];

    dispatch(addItemToCart(payload));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: product.productName,
          text: product.teaser || product.descriptions,
          url: shareUrl,
        });
        return;
      } catch (err) {
        // Pembeli menutup dialog share: jangan lanjut menyalin link.
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin tautan produk ini:", shareUrl);
    }
  };

  const whatsappMessage = `Halo PasarBone, saya ingin memesan *${product.productName}*${
    activeItem?.namaItem ? ` (${activeItem.namaItem})` : ""
  } sebanyak ${quantity} pcs. Link: ${shareUrl}`;
  const whatsappUrl = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappMessage,
  )}`;

  const descriptionText = Array.isArray(product.descriptions)
    ? product.descriptions.join("\n")
    : product.descriptions;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 sm:text-sm"
        >
          <Link href="/" className="transition hover:text-zinc-950">
            Beranda
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/products" className="transition hover:text-zinc-950">
            Produk
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-zinc-950">
            {product.productName}
          </span>
        </nav>

        {/* Main Product Card */}
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-8">
          {/* Left: Gallery */}
          <div className="space-y-3 lg:col-span-6">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Perbesar gambar ${product.productName}`}
              className="relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100"
            >
              <img
                src={gallery[activeImageIdx] ?? gallery[0]}
                alt={product.productName}
                className="h-full w-full object-cover"
              />
              {discountLabel > 0 && (
                <span className="absolute top-3 left-3 rounded-full bg-zinc-950 px-3 py-1 text-xs font-semibold text-white">
                  Diskon {discountLabel}%
                </span>
              )}
            </button>

            {gallery.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {gallery.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`Lihat gambar ${idx + 1}`}
                    aria-current={activeImageIdx === idx}
                    className={`relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                      activeImageIdx === idx
                        ? "border-zinc-950"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.productName} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details & Actions */}
          <div className="flex flex-col gap-6 lg:col-span-6">
            <div className="space-y-4">
              {/* Categories & Actions */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(product.categories ?? []).map((cat) => (
                    <Link
                      key={cat}
                      href={`/category/${encodeURIComponent(cat.toLowerCase().trim())}`}
                      className="rounded-full border border-zinc-200 bg-zinc-100 px-3 py-0.5 text-xs font-medium text-zinc-800 transition hover:border-zinc-950"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-label={
                      isWishlisted
                        ? "Hapus dari wishlist"
                        : "Tambah ke wishlist"
                    }
                    aria-pressed={isWishlisted}
                    className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition ${
                      isWishlisted
                        ? "border-zinc-950 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-950"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Bagikan produk"
                    title={copied ? "Link disalin!" : "Bagikan produk"}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-900 transition hover:border-zinc-950"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Share2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {product.productName}
                </h1>
                {product.teaser && (
                  <p className="mt-1.5 text-sm text-zinc-600">
                    {product.teaser}
                  </p>
                )}
              </div>

              {/* Price */}
              <div className="flex flex-wrap items-baseline gap-3 border-y border-zinc-100 py-4">
                <span className="text-3xl font-extrabold text-zinc-950">
                  {formatRupiah(finalPrice)}
                </span>
                {discountAmount > 0 && (
                  <>
                    <span className="text-sm text-zinc-400 line-through">
                      {formatRupiah(basePrice)}
                    </span>
                    {discountLabel > 0 && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        Hemat {discountLabel}%
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Stock */}
              <p
                className={`inline-flex items-center gap-1.5 text-sm font-medium ${
                  isOutOfStock ? "text-red-600" : "text-emerald-700"
                }`}
              >
                <PackageCheck className="h-4 w-4" />
                {isOutOfStock
                  ? "Stok habis"
                  : activeItem?.stokItem != null
                    ? `Stok tersedia: ${currentStock}`
                    : "Stok tersedia"}
              </p>

              {/* Varian */}
              {items.length > 1 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                    Pilih Varian
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => {
                      const selected = item.idItem === activeItem?.idItem;
                      const itemPrice = Number(item.hargaItem) || 0;
                      const itemDiscount = Number(item.nilaiDiskon) || 0;
                      const itemFinal =
                        itemDiscount > 0
                          ? itemPrice - (itemPrice * itemDiscount) / 100
                          : itemPrice;

                      return (
                        <button
                          key={item.idItem}
                          type="button"
                          onClick={() => handleSelectVariant(item.idItem)}
                          aria-pressed={selected}
                          className={`cursor-pointer rounded-xl border px-3.5 py-2 text-left text-sm transition ${
                            selected
                              ? "border-zinc-950 bg-zinc-950 text-white"
                              : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-950"
                          }`}
                        >
                          <span className="block font-semibold">
                            {item.namaItem}
                          </span>
                          <span
                            className={`block text-xs ${
                              selected ? "text-zinc-300" : "text-zinc-500"
                            }`}
                          >
                            {formatRupiah(itemFinal)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-wider text-zinc-500 uppercase">
                  Jumlah
                </p>
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || isOutOfStock}
                      aria-label="Kurangi jumlah"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-zinc-900 transition hover:text-zinc-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={Math.max(1, currentStock)}
                      value={quantity}
                      disabled={isOutOfStock}
                      onChange={(e) => {
                        const next = Number.parseInt(e.target.value, 10);
                        if (Number.isNaN(next)) return;
                        setQuantity(
                          Math.min(Math.max(1, next), Math.max(1, currentStock)),
                        );
                      }}
                      aria-label="Jumlah pesanan"
                      className="h-10 w-12 border-x border-zinc-200 bg-transparent text-center text-sm font-semibold text-zinc-950 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          Math.min(Math.max(1, currentStock), q + 1),
                        )
                      }
                      disabled={quantity >= currentStock || isOutOfStock}
                      aria-label="Tambah jumlah"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-zinc-900 transition hover:text-zinc-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="text-xs text-zinc-500">
                    Subtotal:{" "}
                    <span className="font-semibold text-zinc-950">
                      {formatRupiah(finalPrice * quantity)}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || !activeItem}
                className={`inline-flex h-12 min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold whitespace-nowrap transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:flex-1 ${
                  addedFeedback
                    ? "bg-emerald-600 text-white"
                    : "bg-zinc-950 text-white hover:bg-zinc-800"
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4 stroke-[2.5]" />
                    Ditambahkan!
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    {isOutOfStock ? "Stok Habis" : "Tambah ke Keranjang"}
                  </>
                )}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-[#25D366] px-6 text-sm font-semibold text-zinc-950 transition hover:border-emerald-950"
              >
                <MessageCircle className="h-4 w-4" />
                Pesan via WhatsApp
              </a>
            </div>

            {/* Description */}
            {descriptionText && (
              <div className="space-y-2 border-t border-zinc-100 pt-4">
                <h2 className="text-sm font-bold tracking-tight text-zinc-950">
                  Deskripsi Produk
                </h2>
                <p className="text-sm leading-relaxed whitespace-pre-line text-zinc-600">
                  {descriptionText}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Local Delivery & Guarantee Strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-xs font-bold tracking-wider text-zinc-950 uppercase">
              Pengiriman Cepat Bone
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Pengiriman instan &amp; sameday untuk wilayah Watampone, Sibulue,
              Tanete Riattang, dan sekitarnya.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-xs font-bold tracking-wider text-zinc-950 uppercase">
              Jaminan Produk Segar
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Dikemas aman sesuai standar bahan pangan &amp; ternak lokal
              PasarBone.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-xs font-bold tracking-wider text-zinc-950 uppercase">
              Pembayaran Fleksibel
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              Mendukung QRIS, Transfer Bank, dan COD untuk area jangkauan kurir
              lokal.
            </p>
          </div>
        </section>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-zinc-950 sm:text-xl">
                  Produk Terkait Lainnya
                </h2>
                <p className="text-xs text-zinc-500">
                  Pilihan produk serupa dalam kategori yang sama
                </p>
              </div>
              <Link
                href="/products"
                className="text-xs font-semibold text-zinc-950 underline underline-offset-4 transition hover:text-zinc-600"
              >
                Lihat Semua
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((rel) => {
                const firstItem = rel.productItems?.[0];
                const relPrice = Number(firstItem?.hargaItem) || 0;
                const relDiscount = Number(firstItem?.nilaiDiskon) || 0;
                const relFinal =
                  relDiscount > 0
                    ? relPrice - (relPrice * relDiscount) / 100
                    : relPrice;
                const relImg =
                  firstItem?.imagesItem?.[0] ||
                  rel.productImages?.[0] ||
                  "/images/placeholder.jpg";

                return (
                  <Link
                    key={rel.idProduct}
                    href={`/${rel.productSlug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:border-zinc-950"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                      <img
                        src={relImg}
                        alt={rel.productName}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="line-clamp-1 text-sm font-semibold text-zinc-950">
                          {rel.productName}
                        </p>
                        {firstItem?.namaItem && (
                          <p className="mt-0.5 text-xs text-zinc-500">
                            {firstItem.namaItem}
                          </p>
                        )}
                      </div>
                      <p className="mt-3 text-sm font-bold text-zinc-950">
                        {formatRupiah(relFinal)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Transparent Image Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau gambar ${product.productName}`}
          className="fixed inset-0 z-50 flex animate-in items-center justify-center bg-transparent p-4 fade-in duration-200"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl border border-zinc-200/80 bg-transparent shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Tutup pratinjau gambar"
              className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-zinc-950/75 text-white backdrop-blur-xs transition hover:bg-zinc-950"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src={gallery[activeImageIdx] ?? gallery[0]}
              alt={product.productName}
              className="max-h-[82vh] w-auto max-w-full object-contain"
            />

            <div className="bg-zinc-950/75 px-4 py-2 text-center text-xs font-medium text-white backdrop-blur-xs">
              {product.productName}
              {activeItem?.namaItem ? ` — ${activeItem.namaItem}` : ""}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
