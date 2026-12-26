"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ShoppingBag, Sparkles } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { addItemToCart } from "@/lib/features/cart/cartSlice"; // Sesuaikan path cartSlice Anda
import { generateCartId, formatRupiah } from "@/lib/functions/generalApp";

export interface ProductItem {
  id: number;
  idProduct: string;
  productName: string;
  productSlug?: string;
  categories?: string[];
  idItem: string;
  namaItem: string;
  hargaItem: number;
  nilaiDiskon: number;
  imagesItem?: string[];
  description: string;
  badge: string;
  quantity?: number;
}

const PRODUCTS: ProductItem[] = [
  {
    id: 1,
    idProduct: "PROD-98a948cd-00bf-4a8f-ad02-93aaa427ddfa",
    productName: "DOC Ayam Kampung Asli",
    productSlug: "doc-ayam-kampung-asli",
    categories: ["doc", "ayam"],
    idItem: "ITEM-bb4928e1",
    namaItem: "doc",
    hargaItem: 10000,
    nilaiDiskon: 0,
    description: "DOC ayam kampung asli, sehat, dan natural",
    imagesItem: [
      "https://res.cloudinary.com/dv31qjkfz/image/upload/v1798240844/Healthy_Chicks_Farm_Promotion.png",
      "https://res.cloudinary.com/dv31qjkfz/image/upload/v1798240955/20261226_061359.jpg",
    ],
    badge: "Best Seller",
    quantity: 1,
  },
  {
    id: 2,
    idProduct: "PROD-61abbf5c-15ce-4a0a-ab7a-90857d6279be",
    productName: "Kripik Pisang Besar",
    productSlug: "kripik-pisang-besar",
    categories: ["cemilan", "kripik"],
    idItem: "ITEM-aab9cfca",
    namaItem: "1 Pcs",
    hargaItem: 5000,
    nilaiDiskon: 0,
    description: "Kripik Pisang Original",
    imagesItem: [
      "https://res.cloudinary.com/dv31qjkfz/image/upload/v1798240948/Rustic_Banana_Chips_Still_Life.png",
      "https://res.cloudinary.com/dv31qjkfz/image/upload/v1798240957/20261226_064632.jpg",
    ],
    badge: "New Arrival",
    quantity: 1,
  },
];

export default function HotTwoProducts() {
  const dispatch = useDispatch();

  // State untuk efek animasi tombol per produk & notifikasi toast
  const [addedItemId, setAddedItemId] = useState<string | null>(null);
  const [toastProduct, setToastProduct] = useState<string | null>(null);

  // Simpan timer agar klik beruntun tidak saling memotong animasi/toast
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleAddToCart = (product: ProductItem, hargaAkhir: number) => {
    const idList = generateCartId("LIST");
    const qty = 1; // Default quantity 1 saat klik dari kartu produk

    const hargaItemNum = Number(product.hargaItem) || 0;
    const nilaiDiskon = Number(product.nilaiDiskon) || 0;
    const hargaDiskon = (hargaItemNum * nilaiDiskon) / 100;
    const totalHargaItem = hargaItemNum * qty;

    const cartProduct = {
      id: idList,
      idList,
      idProduct: product.idProduct,
      productSlug: product.productSlug,
      idItem: product.idItem,
      productName: product.productName,
      namaItem: product.namaItem,
      productImage: product.imagesItem?.[0] ?? "",
      hargaItem: hargaItemNum,
      hargaDiskon,
      nilaiDiskon,
      quantity: qty,
      totalHargaItem, // hargaItem * qty
      hargaList: (Number(hargaAkhir) || 0) * qty, // (hargaItem - hargaDiskon) * qty
    } as unknown as Parameters<typeof addItemToCart>[0];

    // Kirim data ke Redux Store
    dispatch(addItemToCart(cartProduct));

    // Picu animasi tombol & toast notifikasi (reset timer sebelumnya)
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);

    setAddedItemId(product.idItem);
    setToastProduct(`${product.productName} (${product.namaItem})`);

    addedTimerRef.current = setTimeout(() => setAddedItemId(null), 1500);
    toastTimerRef.current = setTimeout(() => setToastProduct(null), 2500);
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
      {/* Section Header */}
      <div className="mb-10 flex flex-col gap-4 border-b border-zinc-200/80 pb-8 sm:mb-12 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1 text-xs font-medium tracking-wide text-zinc-700">
            <Sparkles className="h-3.5 w-3.5 text-zinc-900" />
            Featured Selection
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl">
            New Hot Products
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-zinc-500 sm:text-base lg:pb-1 lg:text-right">
          Handcrafted local delicacies made with authentic ingredients.
        </p>
      </div>
    
      {/* Responsive Product Grid */}
      <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-2">
        {PRODUCTS.map((product, productIdx) => {
          const isAdded = addedItemId === product.idItem;
    
          const hargaItem = Number(product.hargaItem) || 0;
          const nilaiDiskon = Number(product.nilaiDiskon) || 0;
          const hasDiscount = nilaiDiskon > 0 && nilaiDiskon < 100;
          const hargaAkhir = hasDiscount
            ? hargaItem - (hargaItem * nilaiDiskon) / 100
            : hargaItem;
    
          const images = product.imagesItem ?? [];
          const hasMultipleImages = images.length > 1;
    
          return (
            <article
              key={product.id}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-sm shadow-zinc-900/[0.02] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-zinc-300 hover:shadow-xl hover:shadow-zinc-900/[0.06] motion-reduce:transition-none sm:flex-row lg:flex-col xl:flex-row"
            >
              {/* Image Container */}
              <div className="relative w-full shrink-0 overflow-hidden border-b border-zinc-100 bg-zinc-50/70 sm:w-[44%] sm:border-r sm:border-b-0 lg:w-full lg:border-r-0 lg:border-b xl:w-[46%] xl:border-r xl:border-b-0">
                {/* Top Badges */}
                <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
                  {product.badge ? (
                    <span className="rounded-full bg-zinc-900/90 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-md">
                      {product.badge}
                    </span>
                  ) : (
                    <span />
                  )}
    
                  {hasDiscount && (
                    <span className="rounded-full border border-zinc-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-zinc-900 shadow-xs backdrop-blur-md">
                      -{Math.round(nilaiDiskon)}%
                    </span>
                  )}
                </div>
    
                <div
                  className="relative aspect-[4/3] w-full sm:aspect-auto sm:h-full sm:min-h-[290px] lg:aspect-[16/10] lg:min-h-0 xl:aspect-auto xl:min-h-[340px]"
                  onClick={(e) => {
                    if (hasMultipleImages) e.stopPropagation();
                  }}
                >
                  {images.length > 0 ? (
                    <Swiper
                      modules={[Pagination, A11y, Keyboard]}
                      slidesPerView={1}
                      spaceBetween={8}
                      grabCursor={hasMultipleImages}
                      loop={hasMultipleImages}
                      keyboard={{ enabled: true }}
                      a11y={{
                        prevSlideMessage: "Gambar sebelumnya",
                        nextSlideMessage: "Gambar berikutnya",
                        paginationBulletMessage: "Ke gambar {{index}}",
                      }}
                      pagination={{
                        clickable: true,
                        dynamicBullets: true,
                      }}
                      className="h-full w-full [&_.swiper-pagination]:!bottom-3 [&_.swiper-pagination-bullet]:!bg-zinc-400/70 [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet-active]:!w-4 [&_.swiper-pagination-bullet-active]:!rounded-full [&_.swiper-pagination-bullet-active]:!bg-zinc-900 [&_.swiper-pagination-bullet-active]:!opacity-100"
                    >
                      {images.map((imgUrl, index) => (
                        <SwiperSlide key={`${product.idProduct}-img-${index}`}>
                          <div className="relative flex h-full w-full items-center justify-center p-7 sm:p-8">
                            <Image
                              src={imgUrl}
                              alt={`${product.productName} - Gambar ${index + 1}`}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 44vw, 300px"
                              className="object-contain p-5 drop-shadow-sm transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none sm:p-6"
                              priority={productIdx === 0 && index === 0}
                            />
                          </div>
                        </SwiperSlide>
                      ))}
                    </Swiper>
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center p-7 sm:p-8">
                      <Image
                        src="/images/placeholder.png"
                        alt={product.productName}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 44vw, 300px"
                        className="object-contain p-5 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none sm:p-6"
                      />
                    </div>
                  )}
                </div>
              </div>
    
              {/* Product Details */}
              <div className="flex w-full flex-1 flex-col justify-between p-6 sm:p-7 lg:p-8">
                <div>
                  {/* Optional Category Pill */}
                  {product.categories && product.categories.length > 0 && (
                    <p className="mb-2 text-xs font-medium tracking-wider text-zinc-400 uppercase">
                      {product.categories.join(" • ")}
                    </p>
                  )}
    
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-semibold tracking-tight text-zinc-900 transition-colors duration-300 group-hover:text-zinc-700 sm:text-2xl">
                      {product.productName}
                    </h3>
                    <span className="mt-0.5 shrink-0 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">
                      {product.namaItem}
                    </span>
                  </div>
    
                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-zinc-500">
                    {product.description}
                  </p>
    
                  <div className="mt-5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="text-2xl font-bold tracking-tight text-zinc-950">
                      {formatRupiah(hargaAkhir)}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm font-normal text-zinc-400 line-through">
                        {formatRupiah(hargaItem)}
                      </span>
                    )}
                  </div>
                </div>
    
                <div className="mt-6 border-t border-zinc-100 pt-5">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product, hargaAkhir)}
                    className={`inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border px-6 py-3 text-sm font-medium transition-all duration-300 active:scale-[0.98] motion-reduce:transition-none ${
                      isAdded
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-600/20"
                        : "border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800 hover:shadow-md hover:shadow-zinc-900/10"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-4 w-4 stroke-[2.5]" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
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
    
      {/* Toast Notifikasi */}
      <AnimatePresence>
        {toastProduct && (
          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex max-w-full items-center gap-3 rounded-full border border-zinc-800/80 bg-zinc-900/95 px-5 py-3 text-sm font-medium text-white shadow-2xl backdrop-blur-md"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              </span>
              <span className="truncate">
                {toastProduct} ditambahkan ke keranjang
              </span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>

    
  );
}
