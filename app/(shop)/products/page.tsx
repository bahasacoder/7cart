"use client";

import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/lib/store"; // adjust if your store path is "@/store"
import { addItemToCart } from "@/lib/features/cart/cartSlice";
import { generateCartId, formatRupiah } from "@/lib/functions/generalApp";
import {
  Tag,
  BadgeCheck,
  ChevronRight,
  Check,
  ShoppingCart,
  Share2,
  Heart,
  X,
} from "lucide-react";
import ProductSearchBox from "@/components/ProductSearchBox";
import productsData from "@/data/products.json";
import {
  addItemToWishlist,
  removeItemFromWishlist,
} from "@/lib/features/wishlist/wishlistSlice";

export interface ProductVariantItem {
  idItem: string;
  namaItem: string;
  imagesItem: string[];
  size: string;
  unit: string;
  netto: string;
  dimensi: string;
  hargaItem: number;
  hargaDiskon: number;
  nilaiDiskon: number;
  stokItem: number;
  fitur: string[];
}

export interface ProductData {
  idProduct: string;
  productName: string;
  productSlug: string;
  productImages: string[];
  categories: string[];
  teaser: string;
  descriptions: string;
  specification: string;
  satuan?: string;
  productItems: ProductVariantItem[];
}

interface ProductGridProps {
  products?: ProductData[];
  onSelectProduct?: (product: ProductData) => void;
}

const resolveProductImage = (product: ProductData): string => {
  const variantRemoteImg = product.productItems
    .flatMap((item) => item.imagesItem)
    .find((img) => img.startsWith("http://") || img.startsWith("https://"));

  if (variantRemoteImg) return variantRemoteImg;

  const mainImg = product.productImages.find((img) => Boolean(img));
  if (!mainImg) return "/images/placeholder.jpg";
  if (mainImg.startsWith("http") || mainImg.startsWith("/")) return mainImg;
  return `/images/${mainImg}`;
};

const DEFAULT_PRODUCTS: ProductData[] = Array.isArray(productsData)
  ? (productsData as unknown as ProductData[])
  : ((productsData as { products?: ProductData[] }).products ?? []);


export default function ProductGridShop({
  products = DEFAULT_PRODUCTS,
  onSelectProduct,
}: ProductGridProps) {
  const dispatch = useDispatch();
  const [addedIdItem, setAddedIdItem] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    alt: string;
  } | null>(null);
    useEffect(() => {
      if (!previewImage) return;
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setPreviewImage(null);
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [previewImage]);

  const wishlistItems = useSelector(
    (state: RootState) => state.wishlist?.items ?? [],
  );

  const handleSelectVariant = (idProduct: string, idItem: string) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [idProduct]: idItem,
    }));
  };

  const isProductWishlisted = (product: ProductData): boolean =>
    wishlistItems.some(
      (item: any) =>
        item.id === product.idProduct ||
        (item as { idProduct?: string }).idProduct === product.idProduct,
    );

  const onToggleWishlist = (
    product: ProductData,
    activeItem?: ProductVariantItem,
  ) => {
    if (isProductWishlisted(product)) {
      dispatch(removeItemFromWishlist(product.idProduct));
      return;
    }

    const hargaItemNum = Number(activeItem?.hargaItem) || 0;
    const discountAmount = Number(activeItem?.hargaDiskon) || 0;

    const wishlistPayload = {
      id: product.idProduct,
      idProduct: product.idProduct,
      idItem: activeItem?.idItem,
      productName: activeItem?.namaItem
        ? `${product.productName} (${activeItem.namaItem})`
        : product.productName,
      productSlug: product.productSlug,
      productImage: activeItem?.imagesItem?.[0] ?? resolveProductImage(product),
      hargaItem: hargaItemNum,
      hargaDiskon: discountAmount,
      nilaiDiskon: activeItem?.nilaiDiskon ?? 0,
    } as unknown as Parameters<typeof addItemToWishlist>[0];

    dispatch(addItemToWishlist(wishlistPayload));
  };

  const handleAddToCart = (
    product: ProductData,
    activeItem: ProductVariantItem,
  ) => {
    if (!activeItem || activeItem.stokItem <= 0) return;

    const newIdList = generateCartId("LIST");
    const qty = 1;
    const hargaItemNum = Number(activeItem.hargaItem) || 0;
    const discountAmount = Number(activeItem.hargaDiskon) || 0;
    const finalPrice =
      discountAmount > 0 && discountAmount < hargaItemNum
        ? hargaItemNum - discountAmount
        : hargaItemNum;

    const cartPayload = {
      id: newIdList,
      idList: newIdList,
      idProduct: product.idProduct,
      idItem: activeItem.idItem,
      productName: `${product.productName} (${activeItem.namaItem})`,
      productImage: activeItem.imagesItem?.[0] ?? resolveProductImage(product),
      hargaItem: hargaItemNum,
      hargaDiskon: discountAmount,
      nilaiDiskon: activeItem.nilaiDiskon ?? 0,
      quantity: qty,
      totalHargaItem: hargaItemNum * qty,
      hargaList: finalPrice * qty,
    } as unknown as Parameters<typeof addItemToCart>[0];

    dispatch(addItemToCart(cartPayload));

    setAddedIdItem(activeItem.idItem);
    setTimeout(() => {
      setAddedIdItem((prev) => (prev === activeItem.idItem ? null : prev));
    }, 1500);
  };

  const [shuffledProducts, setShuffledProducts] =
    useState<ProductData[]>(products);

  useEffect(() => {
    const copy = [...products];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setShuffledProducts(copy);
  }, [products]);

  async function handleShareProduct(
    product: ProductData,
    activeItem?: ProductVariantItem,
  ) {
    const shareUrl = `${window.location.origin}/products/${product.productSlug}`;
    const variantLabel = activeItem?.namaItem ? ` (${activeItem.namaItem})` : "";
    const shareTitle = `${product.productName}${variantLabel}`;
    const shareText = `Cek ${shareTitle} - ${product.teaser || product.descriptions}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(product.idProduct);
      setTimeout(() => {
        setCopiedId((prev) => (prev === product.idProduct ? null : prev));
      }, 2000);
    } catch {
      window.prompt("Salin link produk ini:", shareUrl);
    }
  }

  return (
    <div className="w-full min-h-screen bg-background">
      <div className="w-full max-w-7xl mx-auto px-4 py-8 md:p-12 space-y-12">
      {/* Header Banner */}
        <header className="w-full flex flex-col items-center justify-center py-12 px-6 text-center bg-stone-100 rounded-2xl">
          <h1 className="font-bold text-3xl md:text-5xl text-slate-900">
            Produk Unggulan Pasar Bone
          </h1>
          <p className="mt-3 text-base md:text-lg text-slate-600 max-w-xl">
            Temukan berbagai produk organik, alami, dan berkualitas tinggi dari
            Pasar Bone, yang mendukung gaya hidup sehat dan berkelanjutan.
          </p>
        </header>
      <section className="mx-auto mt-24 w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {shuffledProducts.map((product) => {
            const selectedIdItem = selectedVariants[product.idProduct];
            const activeItem =
              product.productItems.find((item) => item.idItem === selectedIdItem) ||
              product.productItems[0];

            const currentStock = activeItem?.stokItem ?? 0;
            const basePrice = activeItem?.hargaItem ?? 0;
            const discountAmount = activeItem?.hargaDiskon ?? 0;
            const discountPercent = activeItem?.nilaiDiskon ?? 0;

            const finalPrice =
              discountAmount > 0 && discountAmount < basePrice
                ? basePrice - discountAmount
                : basePrice;

            const imageUrl =
              activeItem?.imagesItem?.[0] || resolveProductImage(product);

            const isPremium =
              activeItem?.fitur?.includes("premium") ||
              product.productItems.some((item) => item.fitur.includes("premium"));

            const isOutOfStock = !activeItem || currentStock <= 0;
            const isAdded = addedIdItem === activeItem?.idItem;

            return (
              <article
                key={product.idProduct}
                className="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition-all duration-300 hover:border-indigo-200 hover:shadow-md"
              >
                {/* Thumbnail */}
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-zinc-100">
                  <img
                    src={imageUrl}
                    alt={`${product.productName} - ${activeItem?.namaItem || ""}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setPreviewImage({
                        url: imageUrl,
                        alt: `${product.productName}${activeItem?.namaItem ? ` - ${activeItem.namaItem}` : ""}`,
                      });
                    }}
                    className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                    {previewImage && (
                      <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4 animate-in fade-in duration-200"
                        onClick={() => setPreviewImage(null)}
                      >
                        <div
                          className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl border border-zinc-200/80 bg-transparent shadow-2xl dark:border-zinc-700/80"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setPreviewImage(null)}
                            aria-label="Tutup pratinjau gambar"
                            className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs transition hover:bg-black/85"
                          >
                            <X className="size-4" />
                          </button>
                    
                          <img
                            src={previewImage.url}
                            alt={previewImage.alt}
                            className="max-h-[82vh] w-auto max-w-full object-contain"
                          />
                    
                          <div className="bg-black/60 px-4 py-2 text-center text-xs font-medium text-white backdrop-blur-xs">
                            {previewImage.alt}
                          </div>
                        </div>
                      </div>
                    )}
                  {discountPercent > 0 && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs">
                      <Tag className="size-3" />
                      Hemat {discountPercent}%
                    </span>
                  )}

                  {isPremium && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
                      <BadgeCheck className="size-3" />
                      Premium
                    </span>
                  )}
                  {/* Wishlist Button (Bottom-Left) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onToggleWishlist(product, activeItem);
                    }}
                    aria-label={
                      isProductWishlisted(product)
                        ? "Hapus dari wishlist"
                        : "Tambah ke wishlist"
                    }
                    className={`absolute bottom-2.5 left-2.5 inline-flex size-8 items-center justify-center rounded-full border backdrop-blur-xs transition ${
                      isProductWishlisted(product)
                        ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                        : "border-zinc-200/80 bg-white/85 text-zinc-800 hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-900/85 dark:text-zinc-200 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <Heart
                      className={`size-4 transition-transform active:scale-90 ${
                        isProductWishlisted(product) ? "fill-current" : ""
                      }`}
                    />
                  </button>

                  <span className="absolute right-2.5 bottom-2.5 rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                    Stok: {currentStock} {activeItem?.unit || product.satuan}
                  </span>
                </div>

                {/* Body */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4">
                  <div className="min-w-0 space-y-2">
                    <h3 className="line-clamp-1 text-base font-semibold text-zinc-900 transition-colors group-hover:text-indigo-600">
                      <a
                        href={`/products/${product.productSlug}`}
                        onClick={(e) => {
                          if (onSelectProduct) {
                            e.preventDefault();
                            onSelectProduct(product);
                          }
                        }}
                      >
                        {product.productName}
                      </a>
                    </h3>

                    <p className="line-clamp-2 text-xs leading-relaxed text-zinc-500">
                      {product.descriptions}
                    </p>

                    {/* Interactive Variant Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {product.productItems.slice(0, 3).map((variant) => {
                        const isSelected = activeItem?.idItem === variant.idItem;
                        const variantOut = variant.stokItem <= 0;

                        return (
                          <button
                            key={variant.idItem}
                            type="button"
                            disabled={variantOut}
                            onClick={() =>
                              handleSelectVariant(product.idProduct, variant.idItem)
                            }
                            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                              isSelected
                                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                                : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300"
                            } ${variantOut ? "cursor-not-allowed opacity-40 line-through" : ""}`}
                          >
                            {variant.namaItem}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Footer: Harga & Tombol Keranjang */}
                  <div className="space-y-3 border-t border-zinc-100 pt-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        {discountAmount > 0 && discountAmount < basePrice && (
                          <p className="text-xs text-zinc-400 line-through">
                            {formatRupiah(basePrice)}
                          </p>
                        )}
                        <p className="text-base font-bold text-zinc-900">
                          {formatRupiah(finalPrice)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleShareProduct(product, activeItem)}
                          title="Bagikan produk"
                          aria-label={`Bagikan ${product.productName}`}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition ${
                            copiedId === product.idProduct
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                          }`}
                        >
                          {copiedId === product.idProduct ? (
                            <>
                              <Check className="size-3.5" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Share2 className="size-3.5" />
                              <span>Share</span>
                            </>
                          )}
                        </button>
                        <a
                          href={`/products/${product.productSlug}`}
                          className="inline-flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-700"
                        >
                          Detail
                          <ChevronRight className="size-3.5" />
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product, activeItem)}
                      disabled={isOutOfStock || isAdded}
                      className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                        isOutOfStock
                          ? "cursor-not-allowed bg-zinc-100 text-zinc-400"
                          : isAdded
                          ? "scale-100 bg-emerald-600 text-white shadow-xs"
                          : "cursor-pointer bg-zinc-900 text-white hover:bg-indigo-700 hover:shadow-sm active:scale-95"
                      }`}
                    >
                      {isOutOfStock ? (
                        <span>Out of Stock</span>
                      ) : isAdded ? (
                        <>
                          <Check className="size-4 animate-bounce" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="size-4" />
                          <span>Add to Cart</span>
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
    </div>
    </div>
  );
}
