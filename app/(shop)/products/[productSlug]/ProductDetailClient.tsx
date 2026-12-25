"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Product, ProductItem } from "@/types/product";
import { useDispatch } from "react-redux";
import { addItemToCart } from "@/lib/features/cart/cartSlice";
import { generateCartId, formatRibuan } from "@/lib/functions/generalApp";
import {
  ShoppingBag,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
} from "lucide-react";

// Nomor WhatsApp toko (format internasional tanpa "+", mis. "6281234567890").
// Biarkan kosong agar WhatsApp meminta pembeli memilih kontak tujuan.
const STORE_WHATSAPP_NUMBER = "6285211190139";

interface ProductDetailClientProps {
  product: Product;
}

export default function ProductDetailClient({
  product,
}: ProductDetailClientProps) {
  const dispatch = useDispatch();

  const items = product.productItems ?? [];
  const firstItem = items[0];

  const [selectedItem, setSelectedItem] = useState<ProductItem>(firstItem);
  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [origin, setOrigin] = useState<string>("50% 50%");
  const [copied, setCopied] = useState(false);
  const [quantity, setQuantity] = useState<number>(
    firstItem?.stokItem > 0 ? 1 : 0,
  );
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  function resolveProductImage(prod: Product): string {
    const variantRemoteImg = (prod.productItems ?? [])
      .flatMap((item) => item.imagesItem ?? [])
      .find(
        (img: string) =>
          img.startsWith("http://") || img.startsWith("https://"),
      );

    if (variantRemoteImg) return variantRemoteImg;

    const mainImg = (prod.productImages ?? []).find((img: string) =>
      Boolean(img),
    );
    if (!mainImg) return "/images/placeholder.jpg";
    if (mainImg.startsWith("http") || mainImg.startsWith("/")) return mainImg;
    return `/images/${mainImg}`;
  }

  // Kumpulkan semua gambar (gambar utama produk + gambar dari tiap varian)
  const galleryImages = Array.from(
    new Set([
      ...(product.productImages ?? []),
      ...items.flatMap((item) => item.imagesItem ?? []),
    ]),
  ).filter(Boolean);

  const images =
    galleryImages.length > 0 ? galleryImages : [resolveProductImage(product)];

  const [activeImage, setActiveImage] = useState<string>(images[0] ?? "");

  // Tidak ada varian sama sekali: jangan crash, tampilkan info kosong.
  if (!selectedItem) {
    return (
      <div className="mt-18 min-h-screen bg-zinc-50 py-8 font-sans text-black">
        <div className="mx-auto max-w-6xl rounded-2xl border border-zinc-200 bg-white p-10 text-center shadow-xs">
          <h1 className="text-xl font-bold text-black">{product.productName}</h1>
          <p className="mt-2 text-sm text-zinc-600">
            Produk ini belum memiliki varian yang dapat dipesan.
          </p>
        </div>
      </div>
    );
  }

  // Kalkulasi harga akhir & subtotal berdasarkan varian terpilih (selectedItem)
  const basePrice = Number(selectedItem.hargaItem) || 0;
  const discountAmount = Number(selectedItem.hargaDiskon) || 0;
  const hasDiscount = discountAmount > 0 && discountAmount < basePrice;
  const hargaAkhir = hasDiscount ? basePrice - discountAmount : basePrice;
  const discountPercent =
    hasDiscount && Number(selectedItem.nilaiDiskon) > 0
      ? Number(selectedItem.nilaiDiskon)
      : hasDiscount && basePrice > 0
        ? Math.round((discountAmount / basePrice) * 100)
        : 0;

  const subtotal = hargaAkhir * quantity;

  const isOutOfStock = selectedItem.stokItem <= 0;
  const currentImage = activeImage || images[0] || "";

  const handleSelectVariant = (item: ProductItem) => {
    setSelectedItem(item);
    setQuantity(item.stokItem > 0 ? 1 : 0);
    if (item.imagesItem?.[0]) {
      setActiveImage(item.imagesItem[0]);
    } else {
      setActiveImage(images[0] ?? "");
    }
  };

  const handleAddToCart = (prod: Product, activeItem: ProductItem) => {
    if (!activeItem || activeItem.stokItem <= 0) return;

    const newIdList = generateCartId("LIST");
    const qtyToAdd = quantity > 0 ? quantity : 1;
    const hargaItemNum = Number(activeItem.hargaItem) || 0;
    const discount = Number(activeItem.hargaDiskon) || 0;
    const finalPrice =
      discount > 0 && discount < hargaItemNum
        ? hargaItemNum - discount
        : hargaItemNum;

    const cartPayload = {
      id: newIdList,
      idList: newIdList,
      idProduct: prod.idProduct,
      idItem: activeItem.idItem,
      productName: `${prod.productName} (${activeItem.namaItem})`,
      productImage: activeItem.imagesItem?.[0] ?? resolveProductImage(prod),
      hargaItem: hargaItemNum,
      hargaDiskon: discount,
      nilaiDiskon: activeItem.nilaiDiskon ?? 0,
      quantity: qtyToAdd,
      totalHargaItem: hargaItemNum * qtyToAdd,
      hargaList: finalPrice * qtyToAdd,
    } as unknown as Parameters<typeof addItemToCart>[0];

    dispatch(addItemToCart(cartPayload));
  };

  const onButtonClick = () => {
    if (isOutOfStock || isAdded) return;

    handleAddToCart(product, selectedItem);

    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  const handleScroll = (direction: "left" | "right") => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 160;
    scrollContainerRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  const whatsappMessage = `Halo, saya ingin memesan:\n- Produk: ${product.productName}${
    selectedItem.namaItem ? ` (${selectedItem.namaItem})` : ""
  }\n- Jumlah: ${quantity}\n- Total: Rp ${formatRibuan(subtotal)}`;
  const whatsappUrl = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappMessage,
  )}`;

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareData = {
      title: product?.productName || "Produk Pilihan",
      text: `Cek produk ${product?.productName || "ini"} sekarang!`,
      url: shareUrl,
    };
  
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User canceled share
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="mt-18 min-h-screen overflow-x-hidden bg-zinc-50 py-8 font-sans text-black">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
        <div className="grid grid-cols-1 gap-8 bg-white p-6 text-black md:grid-cols-2 md:p-10">
          {/* Kolom Kiri: Galeri Gambar */}
          <div className="space-y-4">
            <div
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => {
                setIsZoomed(false);
                setOrigin("50% 50%");
              }}
              onMouseMove={handleMouseMove}
              className="relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50"
            >
              {currentImage && (
                <Image
                  src={currentImage}
                  alt={product.productName || "Product image"}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                  style={{
                    transformOrigin: origin,
                    transform: isZoomed ? "scale(2)" : "scale(1)",
                  }}
                  className="object-cover p-2 transition-transform duration-300 ease-out"
                />
              )}
            </div>

            {/* Thumbnail Carousel */}
            {images.length > 1 && (
              <div className="relative flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleScroll("left")}
                  aria-label="Previous thumbnails"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-zinc-300 bg-white text-black transition-colors hover:border-black hover:bg-black hover:text-white"
                >
                  <ChevronLeft className="size-4" />
                </button>

                <div
                  ref={scrollContainerRef}
                  className="no-scrollbar flex flex-1 gap-2.5 overflow-x-auto scroll-smooth py-1"
                >
                  {images.map((img, idx) => {
                    const isActive = currentImage === img;
                    return (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        onClick={() => setActiveImage(img)}
                        aria-label={`Lihat gambar ${idx + 1}`}
                        aria-current={isActive}
                        className={`relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 bg-zinc-50 transition-all ${
                          isActive
                            ? "border-black ring-1 ring-black"
                            : "border-zinc-200 opacity-70 hover:border-zinc-400 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={img}
                          alt={`Thumbnail ${idx + 1}`}
                          fill
                          sizes="64px"
                          className="object-contain p-1"
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => handleScroll("right")}
                  aria-label="Next thumbnails"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-zinc-300 bg-white text-black transition-colors hover:border-black hover:bg-black hover:text-white"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Detail Produk & Aksi */}
          <div className="flex flex-col gap-6">
            <div className="space-y-4">
              {/* Kategori */}
              {product.categories && product.categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {product.categories.map((cat) => (
                    <span
                      key={cat}
                      className="rounded-md border border-zinc-300 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-black uppercase"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              )}

              {/* Judul & Teaser */}
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-black md:text-3xl">
                  {product.productName}
                </h1>
                {product.teaser && (
                  <p className="mt-1.5 text-sm text-zinc-600">
                    {product.teaser}
                  </p>
                )}
              </div>

              {/* Harga */}
              <div className="border-y border-zinc-200 py-4">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl font-extrabold text-black md:text-3xl">
                    Rp {formatRibuan(hargaAkhir)}
                  </span>
                  {hasDiscount && (
                    <>
                      <span className="text-sm text-zinc-400 line-through">
                        Rp {formatRibuan(basePrice)}
                      </span>
                      {discountPercent > 0 && (
                        <span className="rounded border border-black bg-black px-2 py-0.5 text-xs font-semibold text-white">
                          -{discountPercent}%
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Pilihan Varian (productItems) */}
              {items.length > 1 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-black">
                    Pilih Varian
                    {product.satuan || selectedItem.unit
                      ? ` (${product.satuan ?? selectedItem.unit})`
                      : ""}
                    :
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {items.map((item) => {
                      const isSelected = item.idItem === selectedItem.idItem;
                      return (
                        <button
                          key={item.idItem}
                          type="button"
                          onClick={() => handleSelectVariant(item)}
                          aria-pressed={isSelected}
                          className={`cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                            isSelected
                              ? "border-black bg-black text-white shadow-xs"
                              : "border-zinc-300 bg-white text-zinc-800 hover:border-black hover:text-black"
                          }`}
                        >
                          {item.namaItem}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Info Stok & Dimensi */}
              <div className="space-y-1.5 border-t border-zinc-200 pt-3 text-xs text-zinc-500">
                <p>
                  Stok tersedia:{" "}
                  <span
                    className={`font-semibold ${
                      isOutOfStock ? "text-red-600" : "text-black"
                    }`}
                  >
                    {selectedItem.stokItem} {selectedItem.unit}
                  </span>
                </p>
                {selectedItem.dimensi && (
                  <p>Dimensi kemasan: {selectedItem.dimensi}</p>
                )}
                {product.specification && (
                  <p>Spesifikasi: {product.specification}</p>
                )}
              </div>
            </div>

            {/* Tombol Quantity, Add to Cart & Pesan via WhatsApp */}
            <div className="flex w-full flex-col gap-3 border-t border-zinc-200 pt-4">
              {/* Baris 1: Quantity + Add to Cart */}
              <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center">
                {/* Quantity Control (Tinggi seragam h-12) */}
                <div className="flex h-12 w-full shrink-0 items-center justify-between rounded-lg border border-zinc-300 bg-white sm:w-auto sm:justify-start">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    aria-label="Kurangi jumlah"
                    className="inline-flex h-full cursor-pointer items-center justify-center px-3.5 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-10 px-2 text-center text-sm font-semibold text-black"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(Math.max(1, selectedItem.stokItem), q + 1),
                      )
                    }
                    disabled={quantity >= selectedItem.stokItem || isOutOfStock}
                    aria-label="Tambah jumlah"
                    className="inline-flex h-full cursor-pointer items-center justify-center px-3.5 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
            
                {/* Tombol Add to Cart */}
                <button
                  type="button"
                  onClick={onButtonClick}
                  disabled={isOutOfStock || isAdded}
                  className={`inline-flex min-h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed sm:h-12 sm:flex-1 sm:px-6 sm:py-0 ${
                    isAdded
                      ? "border-emerald-100/50 bg-emerald-600 font-bold text-white shadow-md"
                      : "border-black bg-black text-white hover:bg-zinc-800 hover:shadow-md disabled:border-zinc-200 disabled:bg-zinc-200 disabled:text-zinc-400"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-4 w-4 shrink-0 animate-bounce stroke-[2.5]" />
                      <span className="truncate">Berhasil Ditambahkan!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {isOutOfStock
                          ? "Stok Habis"
                          : `Tambah ke Keranjang${
                              quantity > 0 ? ` (Rp ${formatRibuan(subtotal)})` : ""
                            }`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            
              {/* Baris 2: Pesan via WhatsApp + Share */}
              <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center">
                {/* Tombol Pesan via WhatsApp */}
                <a
                  href={isOutOfStock ? undefined : whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={isOutOfStock}
                  tabIndex={isOutOfStock ? -1 : undefined}
                  onClick={(e) => {
                    if (isOutOfStock) e.preventDefault();
                  }}
                  className={`inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-all duration-300 sm:h-12 sm:flex-1 sm:px-6 sm:py-0 ${
                    isOutOfStock
                      ? "pointer-events-none cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400"
                      : "cursor-pointer border-[#25D366] bg-[#25D366] text-white hover:bg-[#1ebe5d] hover:shadow-md active:scale-[0.98]"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0"
                  >
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
                  </svg>
                  <span className="truncate">
                    {isOutOfStock ? "Stok Habis" : "Pesan via WhatsApp"}
                  </span>
                </a>

            
                {/* Tombol Share Responsif (Lebar sejajar dengan Quantity atau pas di kanan) */}
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Bagikan produk"
                  className="inline-flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 transition-all duration-300 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 active:scale-[0.98] sm:w-auto sm:min-w-[124px] sm:px-5"
                >
                  {copied ? (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-emerald-600"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span className="text-emerald-600">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0"
                      >
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                      </svg>
                      <span>Bagikan</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
