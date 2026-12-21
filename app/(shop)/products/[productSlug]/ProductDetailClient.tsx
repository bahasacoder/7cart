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

interface ProductDetailClientProps {
  product: Product;
}

export default function ProductDetailClient({
  product,
}: ProductDetailClientProps) {
  const dispatch = useDispatch();

  const [isAdded, setIsAdded] = useState<boolean>(false);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [origin, setOrigin] = useState<string>("50% 50%");

  const firstItem = product.productItems[0];
  const [selectedItem, setSelectedItem] = useState<ProductItem>(firstItem);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [quantity, setQuantity] = useState<number>(
    firstItem?.stokItem > 0 ? 1 : 0
  );

  // Kumpulkan semua gambar (gambar utama produk + gambar dari tiap varian)
  const galleryImages = Array.from(
    new Set([
      ...(product.productImages || []),
      ...product.productItems.flatMap((item) => item.imagesItem || []),
    ])
  );

  const [activeImage, setActiveImage] = useState<string>(
    galleryImages[0] ?? ""
  );

  // Kalkulasi harga akhir & subtotal berdasarkan varian terpilih (selectedItem)
  const hargaAkhir =
    selectedItem.hargaDiskon > 0 &&
    selectedItem.hargaDiskon < selectedItem.hargaItem
      ? selectedItem.hargaItem - selectedItem.hargaDiskon
      : selectedItem.hargaItem;

  const subtotal = hargaAkhir * quantity;

  const resolveProductImage = (prod: Product): string => {
    const variantRemoteImg = prod.productItems
      .flatMap((item) => item.imagesItem)
      .find(
        (img: string) =>
          img.startsWith("http://") || img.startsWith("https://")
      );

    if (variantRemoteImg) return variantRemoteImg;

    const mainImg = prod.productImages.find((img: string) => Boolean(img));
    if (!mainImg) return "/images/placeholder.jpg";
    if (mainImg.startsWith("http") || mainImg.startsWith("/")) return mainImg;
    return `/images/${mainImg}`;
  };

  const handleSelectVariant = (item: ProductItem) => {
    setSelectedItem(item);
    setQuantity(item.stokItem > 0 ? 1 : 0);
    if (item.imagesItem?.[0]) {
      setActiveImage(item.imagesItem[0]);
    }
  };

  const handleAddToCart = (prod: Product, activeItem: ProductItem) => {
    if (!activeItem || activeItem.stokItem <= 0) return;

    const newIdList = generateCartId("LIST");
    const qtyToAdd = quantity > 0 ? quantity : 1;
    const hargaItemNum = Number(activeItem.hargaItem) || 0;
    const discountAmount = Number(activeItem.hargaDiskon) || 0;
    const finalPrice =
      discountAmount > 0 && discountAmount < hargaItemNum
        ? hargaItemNum - discountAmount
        : hargaItemNum;

    const cartPayload = {
      id: newIdList,
      idList: newIdList,
      idProduct: prod.idProduct,
      idItem: activeItem.idItem,
      productName: `${prod.productName} (${activeItem.namaItem})`,
      productImage: activeItem.imagesItem?.[0] ?? resolveProductImage(prod),
      hargaItem: hargaItemNum,
      hargaDiskon: discountAmount,
      nilaiDiskon: activeItem.nilaiDiskon ?? 0,
      quantity: qtyToAdd,
      totalHargaItem: hargaItemNum * qtyToAdd,
      hargaList: finalPrice * qtyToAdd,
    } as unknown as Parameters<typeof addItemToCart>[0];

    dispatch(addItemToCart(cartPayload));
  };

  const onButtonClick = () => {
    if (selectedItem.stokItem <= 0 || isAdded) return;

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

  const isOutOfStock = !selectedItem || selectedItem.stokItem <= 0;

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
              {activeImage && (
                <Image
                  src={activeImage}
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
            {galleryImages.length > 1 && (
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
                  {galleryImages.map((img, idx) => {
                    const isActive = activeImage === img;
                    return (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        onClick={() => setActiveImage(img)}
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
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Kategori */}
              {product.categories?.length > 0 && (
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
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-extrabold text-black md:text-3xl">
                    Rp {formatRibuan(hargaAkhir)}
                  </span>
                  {selectedItem.hargaDiskon > 0 &&
                    selectedItem.hargaDiskon < selectedItem.hargaItem && (
                      <>
                        <span className="text-sm text-zinc-400 line-through">
                          {formatRibuan(selectedItem.hargaItem)}
                        </span>
                        <span className="rounded border border-black bg-black px-2 py-0.5 text-xs font-semibold text-white">
                          -{selectedItem.nilaiDiskon}%
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-zinc-600">
                    {product.teaser}
                  </p>

                  {/* Pilihan Varian (productItems) */}
                  <div className="space-y-2 pt-2">
                    <p className="text-sm font-semibold text-black">
                      Pilih Varian ({product.satuan ?? selectedItem.unit}):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.productItems.map((item) => {
                        const isSelected = item.idItem === selectedItem.idItem;
                        return (
                          <button
                            key={item.idItem}
                            type="button"
                            onClick={() => handleSelectVariant(item)}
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

                  {/* Info Stok & Dimensi */}
                  <div className="space-y-1.5 border-t border-zinc-200 pt-3 text-xs text-zinc-500">
                    <p>
                      Stok tersedia:{" "}
                      <span className="font-semibold text-black">
                        {selectedItem.stokItem} {selectedItem.unit}
                      </span>
                    </p>
                    <p>Dimensi kemasan: {selectedItem.dimensi}</p>
                    <p>Spesifikasi: {product.specification}</p>
                  </div>
                </div>

                {/* Tombol Quantity & Add to Cart */}
                {/* Tombol Quantity, Add to Cart & Pesan via WhatsApp */}
                <div className="flex flex-col gap-3 border-t border-zinc-200 pt-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center rounded-lg border border-zinc-300 bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        className="cursor-pointer px-3 py-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="px-4 py-2 text-sm font-semibold text-black">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(selectedItem.stokItem, q + 1))
                        }
                        disabled={quantity >= selectedItem.stokItem}
                        className="cursor-pointer px-3 py-2 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                
                    <button
                      type="button"
                      onClick={onButtonClick}
                      disabled={selectedItem.stokItem <= 0}
                      className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border px-6 py-3 text-sm font-semibold transition-all duration-300 active:scale-[0.96] disabled:cursor-not-allowed ${
                        isAdded
                          ? "scale-[1.01] border-emerald-100/50 bg-emerald-600 font-bold text-white shadow-md"
                          : "border-black bg-black text-white hover:bg-zinc-800 hover:shadow-md disabled:border-zinc-200 disabled:bg-zinc-200 disabled:text-zinc-400"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-4 w-4 animate-bounce stroke-[2.5]" />
                          <span>Berhasil Ditambahkan!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" />
                          <span>
                            {selectedItem.stokItem <= 0
                              ? "Stok Habis"
                              : `Tambah ke Keranjang (${formatRibuan(subtotal)})`}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                
                  {/* Tombol Pesan via WhatsApp */}
                  <a
                    href={
                      selectedItem.stokItem > 0
                        ? `https://wa.me{encodeURIComponent(
                            `Halo, saya ingin memesan:\n- Produk: ${selectedItem.namaItem || selectedItem.name}\n- Jumlah: ${quantity}\n- Total: Rp ${formatRibuan(subtotal)}`
                          )}`
                        : undefined
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={selectedItem.stokItem <= 0}
                    onClick={(e) => {
                      if (selectedItem.stokItem <= 0) e.preventDefault();
                    }}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-lg border px-6 py-3 text-sm font-semibold transition-all duration-300 ${
                      selectedItem.stokItem <= 0
                        ? "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400"
                        : "cursor-pointer border-[#25D366] bg-[#25D366] text-white hover:bg-[#1ebe5d] hover:shadow-md active:scale-[0.98]"
                    }`}
                  >
                    {/* Ikon WhatsApp SVG */}
                    <svg
                      xmlns="http://w3.org"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-4 w-4"
                    >
                      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
                    </svg>
                    <span>
                      {selectedItem.stokItem <= 0 ? "Stok Habis" : "Pesan via WhatsApp"}
                    </span>
                  </a>
                </div>
            </div>
            {/* ---- */}
            </div>
            </div>
            </div>
          );
        }
