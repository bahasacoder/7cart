"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { Check, ChevronLeft, ChevronRight, ShoppingCart, Heart, Share2} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion"

import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/lib/store";
import {
  addItemToWishlist,
  removeItemFromWishlist,
} from "@/lib/features/wishlist/wishlistSlice";
// Import Redux Toolkit hooks & action
import { addItemToCart } from "@/lib/features/cart/cartSlice"; // Sesuaikan path cartSlice Anda
import { generateCartId, formatRibuan, formatRupiah } from "@/lib/functions/generalApp"

// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export interface ProductItem {
  id: number;
  idProduct: string;
  productName: string;
  productSlug: string;  
  // productImages: string[];
  categories: string[];
  idItem: string;
  namaItem: string;
  hargaItem: number;
  nilaiDiskon: number;
  imagesItem: string[];
  quantity?: number;
}

const products: ProductItem[] = [
  {
    id: 6,
    idProduct: "PROD-05b38a6e-42da-4f5d-95c5-ce979ed60055",
    productName: "Anakan Ayam Kampung",
    productSlug: "anakan-ayam-kampung",
    idItem: "ITEM-896e4e44",
    namaItem: "200 gr",
    categories: ["Ayam"],
    hargaItem: 20000,
    nilaiDiskon: 0,
    imagesItem: [
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@dd26c643cc88c067b5225453d7e1cc5332e37db5/uploads/2026-02-12T07-35-04-532Z-czubo9knp.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@dd26c643cc88c067b5225453d7e1cc5332e37db5/uploads/2026-02-12T07-35-04-532Z-czubo9knp.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@dd26c643cc88c067b5225453d7e1cc5332e37db5/uploads/2026-02-12T07-35-04-532Z-czubo9knp.png",
    ],
    quantity: 1,
  },
  {
    id: 5,
    idProduct: "PROD-138dc19c-52aa-4d53-b295-59e324d68a85",
    productName: "DOC Ayam Kampung",
    productSlug: "doc-ayam-kampung",
    idItem: "ITEM-1fb54640",
    namaItem: "5 ekor",
    categories: ["Ayam"],
    hargaItem: 50000,
    nilaiDiskon: 0,
    imagesItem: [
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@5836d3cfdc6d204d154b7992ff888b6df3e6759e/uploads/2026-02-12T05-51-25-172Z-bqpydx82p.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@5836d3cfdc6d204d154b7992ff888b6df3e6759e/uploads/2026-02-12T05-51-25-172Z-bqpydx82p.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@5836d3cfdc6d204d154b7992ff888b6df3e6759e/uploads/2026-02-12T05-51-25-172Z-bqpydx82p.png",
    ],
    quantity: 1,
  },
  {
    id: 4,
    idProduct: "PROD-3650e2eb-66d5-4da1-9cfb-146e83b3a214",
    productName: "Indukan AKA Betina",
    productSlug: "indukan-aka-betina",
    idItem: "ITEM-700cd608",
    namaItem: "1 ekor",
    categories: ["Ayam"],
    hargaItem: 80000,
    nilaiDiskon: 0,
    imagesItem: [
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@e3a8ff34a8d74beae6ace2b9b853d2a50fce3773/uploads/2026-02-12T05-56-39-420Z-e1rah59mc.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@e3a8ff34a8d74beae6ace2b9b853d2a50fce3773/uploads/2026-02-12T05-56-39-420Z-e1rah59mc.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@e3a8ff34a8d74beae6ace2b9b853d2a50fce3773/uploads/2026-02-12T05-56-39-420Z-e1rah59mc.png",
    ],
    quantity: 1,
  },
  {
    id: 3,
    idProduct: "PROD-5fd3f354-fa58-4466-b413-a9006c2d5728",
    productName: "Ayam Kampung Frozen",
    productSlug: "ayam-kampung-frozen",
    idItem: "ITEM-d24df704",
    namaItem: "1000 Gram",
    categories: ["Ayam", "Frozen"],
    hargaItem: 100000,
    nilaiDiskon: 0,
    imagesItem: [
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@76d2f18cbbb5d6294cad122fbc5b62baf1d4f5ba/uploads/2026-02-12T07-03-40-599Z-su0xe2suz.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@76d2f18cbbb5d6294cad122fbc5b62baf1d4f5ba/uploads/2026-02-12T07-03-40-599Z-su0xe2suz.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@76d2f18cbbb5d6294cad122fbc5b62baf1d4f5ba/uploads/2026-02-12T07-03-40-599Z-su0xe2suz.png",
    ],
    quantity: 1,
  },
  {
    id: 2,
    idProduct: "PROD-d336f8b3-7b58-417f-9cf0-872038daba02",
    productName: "Telur Ayam Kampung",
    productSlug: "telur-ayam-kampung",
    idItem: "ITEM-bf6eb902",
    namaItem: "6 butir",
    categories: ["Ayam", "Egg"],
    hargaItem: 15000,
    nilaiDiskon: 0,
    imagesItem: [
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@f23f3bcbe88aa817beefd139e1864048af4bb8a6/uploads/2026-02-12T07-08-35-970Z-689dx58l9.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@f23f3bcbe88aa817beefd139e1864048af4bb8a6/uploads/2026-02-12T07-08-35-970Z-689dx58l9.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@f23f3bcbe88aa817beefd139e1864048af4bb8a6/uploads/2026-02-12T07-08-35-970Z-689dx58l9.png",
    ],
    quantity: 1,
  },
  {
    id: 1,
    idProduct: "PROD-269062b1-c936-440c-b85c-023ad3b4709e",
    productName: "Ayam Kampung Pejantan",
    productSlug: "ayam-kampung-pejantan",
    idItem: "ITEM-6c2070ba",
    namaItem: "< 1200 gr",
    categories: ["Ayam", "Meat"],
    hargaItem: 80000,
    nilaiDiskon: 0,
    imagesItem: [
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@7ede68d3dc1c8a65138b92cc464271bfda006a7d/uploads/2026-02-12T07-14-39-174Z-6o4qguvkp.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@7ede68d3dc1c8a65138b92cc464271bfda006a7d/uploads/2026-02-12T07-14-39-174Z-6o4qguvkp.png",
      "https://cdn.jsdelivr.net/gh/free-whiteboard-online/Free-Erasorio-Alternative-for-Collaborative-Design@7ede68d3dc1c8a65138b92cc464271bfda006a7d/uploads/2026-02-12T07-14-39-174Z-6o4qguvkp.png",
    ],
    quantity: 1,
  },
];


export default function ProductPage() {
  const dispatch = useDispatch();
  const [idList, setIdList] = useState<string>(() => generateCartId("LIST"));
  const [itemProduct, setItemProduct] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  // State untuk efek animasi tombol per produk & notifikasi toast
  const [addedItemId, setAddedItemId] = useState<string | null>(null);
  const [toastProduct, setToastProduct] = useState<string | null>(null);
  const wishlistItems = useSelector(
    (state: RootState) => state.wishlist?.items ?? [],
  );

  const isItemWishlisted = (item: ProductItem) =>
  wishlistItems.some(
    (w) =>
      w.id === item.idItem ||
      (w as { idItem?: string }).idItem === item.idItem ||
      w.id === item.idProduct,
  );

const handleToggleWishlist = (item: ProductItem, finalPrice: number) => {
  if (isItemWishlisted(item)) {
    dispatch(removeItemFromWishlist(item.idItem));
    return;
  }

  const hargaItemNum = Number(item.hargaItem) || 0;
  const computedDiskon = (hargaItemNum * (item.nilaiDiskon ?? 0)) / 100;

  dispatch(
    addItemToWishlist({
      id: item.idItem,
      idProduct: item.idProduct,
      idItem: item.idItem,
      productName: `${item.productName} (${item.namaItem})`,
      productSlug: item.productSlug,
      productImage: item.imagesItem?.[0] ?? "",
      hargaItem: hargaItemNum,
      hargaDiskon: computedDiskon,
      nilaiDiskon: item.nilaiDiskon ?? 0,
      hargaAkhir: finalPrice,
    } as unknown as Parameters<typeof addItemToWishlist>[0]),
  );
};

const handleShareProduct = async (item: ProductItem) => {
  const shareUrl = `${window.location.origin}/${item.productSlug}`;
  const shareTitle = `${item.productName} (${item.namaItem})`;

  try {
    if (navigator.share) {
      await navigator.share({
        title: shareTitle,
        text: `Cek ${shareTitle}`,
        url: shareUrl,
      });
      return;
    }
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") return;
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    setCopiedId(item.idItem);
    setTimeout(() => {
      setCopiedId((prev) => (prev === item.idItem ? null : prev));
    }, 2000);
  } catch {
    window.prompt("Salin link produk ini:", shareUrl);
  }
};
  
 const handleAddToCart = (product: ProductItem, hargaAkhir: number) => {
   const newIdList = generateCartId("LIST");
   setIdList(newIdList);
    const qty = 1; // Default quantity 1 saat klik dari kartu produk
    const hargaItemNum = Number(product.hargaItem);
    const hargaDiskon = (hargaItemNum * product.nilaiDiskon) / 100;
    const totalHargaItem = hargaItemNum * qty;
   
      const nextProductState = {
         productName: product.productName,
         productImage: product.imagesItem[0] ?? "", // Ambil gambar pertama dari array imagesItem
         hargaItem: hargaItemNum,
         hargaDiskon: hargaDiskon,
         nilaiDiskon: product.nilaiDiskon,
         quantity: qty, // default=1
         idItem: product.idItem,
         totalHargaItem: totalHargaItem, // hargaItem * Qty
         hargaList: Number(hargaAkhir) * qty, // (hargaItem - hargaDiskon) * Qty
         idList: newIdList,
         // idList: Str_Random(4), // Generate a new random idList for each product added to the cart
      };
    const newItemProduct = [...itemProduct, nextProductState];
        setItemProduct(newItemProduct);
     const cartProduct = {
          ...nextProductState,
          id: newIdList,
      } as unknown as Parameters<typeof addItemToCart>[0];

        console.log('addItemToCart', cartProduct)
        console.log('idList', idList)
     // Kirim data ke Redux Store
    dispatch(addItemToCart(cartProduct));
   
    // Picu animasi tombol & toast notifikasi
    setAddedItemId(product.idItem);
    setToastProduct(`${product.productName} (${product.namaItem})`);

    setTimeout(() => {
      setAddedItemId((prev) => (prev === product.idItem ? null : prev));
    }, 1500);

    setTimeout(() => {
      setToastProduct(null);
    }, 2500);
  };

  return (
          <main className="flex flex-col py-8">
      <section className="flex-1">
        {/* Wadah max-w-7xl membungkus judul SEKALIGUS grid kartu produk */}
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="space-y-2 text-center">
            <p className="text-sm font-medium tracking-wider text-muted-foreground uppercase">
              Ayam Kampung Asli
            </p>
            <h2 className="text-2xl font-semibold sm:text-3xl lg:text-4xl">
              All New Collection
            </h2>
          </div>

          {/* Grid Kartu Produk */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              // Hitung harga akhir jika nilaiDiskon > 0
              const hasDiscount = product.nilaiDiskon > 0;
              const hargaAkhir = hasDiscount
                ? product.hargaItem - (product.hargaItem * product.nilaiDiskon) / 100
                : product.hargaItem;
              const isAdded = addedItemId === product.idItem;
              const isWishlisted = isItemWishlisted(product);
              const isCopied = copiedId === product.idItem;
              const hasMultipleImages = product.imagesItem.length > 1;

              return (
                <div
                  key={product.idItem}
                  data-slot="card"
                  className="group flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs transition-all duration-300 hover:shadow-md"
                >
                  {/* Area Swiper Carousel */}
                  <div
                    className="relative aspect-square w-full overflow-hidden bg-muted/30"
                    aria-roledescription="carousel"
                    aria-label={product.productName}
                    data-slot="carousel"
                  >
                    {/* Top-Right Action Buttons: Wishlist & Share */}
                    <div className="absolute top-3 right-3 z-20 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleToggleWishlist(product, hargaAkhir);
                        }}
                        aria-label={
                          isWishlisted ? "Hapus dari wishlist" : "Tambah ke wishlist"
                        }
                        aria-pressed={isWishlisted}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur-xs transition-all duration-200 hover:scale-105 active:scale-95 ${
                          isWishlisted
                            ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                            : "border-zinc-200/80 bg-white/85 text-zinc-900 hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-900/85 dark:text-zinc-100"
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleShareProduct(product);
                        }}
                        aria-label="Bagikan produk"
                        title={isCopied ? "Link disalin!" : "Bagikan produk"}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border shadow-sm backdrop-blur-xs transition-all duration-200 hover:scale-105 active:scale-95 ${
                          isCopied
                            ? "border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                            : "border-zinc-200/80 bg-white/85 text-zinc-900 hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-900/85 dark:text-zinc-100"
                        }`}
                      >
                        {isCopied ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Share2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    <Swiper
                      modules={[Navigation, Pagination]}
                      navigation={{
                        prevEl: `.prev-${product.idItem}`,
                        nextEl: `.next-${product.idItem}`,
                      }}
                      pagination={{ clickable: true }}
                      loop={hasMultipleImages}
                      className="h-full w-full"
                    >
                      {product.imagesItem.map((imgSrc, idx) => (
                        <SwiperSlide key={`${product.idItem}-${idx}`}>
                          <Link
                            href={`/${product.productSlug}`}
                            className="flex h-full w-full items-center justify-center"
                          >
                            <img
                              src={imgSrc}
                              alt={`${product.productName} ${idx + 1}`}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </Link>
                        </SwiperSlide>
                      ))}
                    </Swiper>

                    {/* Custom Tombol Prev & Next */}
                    {hasMultipleImages && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous slide"
                          className={`prev-${product.idItem} absolute top-1/2 left-3 z-20 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/85 text-gray-900 opacity-90 shadow-md backdrop-blur-xs transition-all duration-300 hover:scale-105 hover:bg-white focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100`}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          aria-label="Next slide"
                          className={`next-${product.idItem} absolute top-1/2 right-3 z-20 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white/85 text-gray-900 opacity-90 shadow-md backdrop-blur-xs transition-all duration-300 hover:scale-105 hover:bg-white focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100`}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}

                    {/* Tombol Add to Cart Slide-Up dengan Animasi Feedback */}
                    <div
                      className={`absolute right-0 bottom-0 left-0 z-10 flex w-full flex-col items-center border-t bg-card/85 px-5 py-3 backdrop-blur-xs transition-all duration-300 ${
                        isAdded
                          ? "translate-y-0 opacity-100"
                          : "translate-y-0 opacity-100 md:translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
                      }`}
                    >
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => handleAddToCart(product, hargaAkhir)}
                        data-slot="button"
                        className={`inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border px-6 text-sm font-medium whitespace-nowrap shadow-xs transition-all duration-300 outline-none ${
                          isAdded
                            ? "border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-600"
                            : "bg-background hover:bg-accent hover:text-accent-foreground"
                        }`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {isAdded ? (
                            <motion.span
                              key="added"
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.18 }}
                              className="inline-flex items-center gap-2"
                            >
                              <Check className="h-4 w-4 stroke-[2.5]" />
                              Ditambahkan!
                            </motion.span>
                          ) : (
                            <motion.span
                              key="default"
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.18 }}
                              className="inline-flex items-center gap-2"
                            >
                              Add to Cart
                              <ShoppingCart className="h-4 w-4" />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </div>
                  </div>

                  {/* Konten Detail Kartu */}
                  <div
                    data-slot="card-content"
                    className="z-10 flex flex-col gap-1.5 bg-card px-6 py-5"
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <Link
                        href={`/${product.productSlug}`}
                        className="line-clamp-1 text-lg hover:underline"
                      >
                        {product.productName}
                      </Link>
                      <span className="shrink-0 text-xl font-bold">
                        {formatRupiah(hargaAkhir)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {product.categories.join(", ")} • {product.namaItem}
                      </span>
                      {hasDiscount && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground line-through">
                            {formatRupiah(product.hargaItem)}
                          </span>
                          <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                            {product.nilaiDiskon}% Off
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
