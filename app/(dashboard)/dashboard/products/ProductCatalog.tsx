"use client";

import { useMemo, useState } from "react";
import productsData from "@/data/products.json";
import type { Product, ProductDatabase, ProductItem } from "@/types/product";
import { useDashboard } from "@/app/(dashboard)/dashboard/DashboardContext";
import sellersData from "@/data/sellers.json";
import type { Seller } from "../sellers/SellersView";

const ALL_SELLERS: Seller[] = Array.isArray(sellersData)
  ? (sellersData as Seller[])
  : [];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

type ProductCardProps = {
  product: Product;
  onSelectDetail: (product: Product, selectedItem: ProductItem) => void;
};

function ProductCard({ product, onSelectDetail }: ProductCardProps) {
  const [selectedItemId, setSelectedItemId] = useState<string>(
    product.productItems[0]?.idItem ?? "",
  );

  const activeItem =
    product.productItems.find((item) => item.idItem === selectedItemId) ??
    product.productItems[0];

  const activeImage =
    activeItem?.imagesItem?.[0] ||
    product.productImages?.[0] ||
    "/placeholder.jpg";

  const finalPrice = activeItem
    ? Math.max(0, activeItem.hargaItem - activeItem.hargaDiskon)
    : 0;
  const hasDiscount = Boolean(activeItem && activeItem.hargaDiskon > 0);
  const outOfStock = !activeItem || activeItem.stokItem <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      {/* Product Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <img
          src={activeImage}
          alt={`${product.productName} - ${activeItem?.namaItem ?? ""}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />

        {/* Category Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.categories.map((cat) => (
            <span
              key={cat}
              className="rounded-full bg-zinc-900/75 px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-white backdrop-blur-sm"
            >
              {cat}
            </span>
          ))}
        </div>

        {hasDiscount && activeItem && (
          <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            -{activeItem.nilaiDiskon}%
          </span>
        )}
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {product.productName}
          </h2>
          {activeItem?.fitur?.includes("premium") && (
            <span className="shrink-0 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              Premium
            </span>
          )}
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {product.teaser}
        </p>

        {/* Variant Selector */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Pilih Kemasan:
            </span>
            {activeItem && (
              <span
                className={
                  activeItem.stokItem > 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-500"
                }
              >
                {activeItem.stokItem > 0
                  ? `Stok: ${activeItem.stokItem} pack`
                  : "Stok habis"}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {product.productItems.map((item) => {
              const isSelected = item.idItem === activeItem?.idItem;
              return (
                <button
                  key={item.idItem}
                  type="button"
                  onClick={() => setSelectedItemId(item.idItem)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-600 text-white shadow-xs dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950"
                      : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-600"
                  }`}
                >
                  {item.namaItem}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price & Actions */}
        <div className="mt-auto pt-5">
          <div className="mb-3 flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
              {formatRupiah(finalPrice)}
            </span>
            {hasDiscount && activeItem && (
              <span className="text-xs text-zinc-400 line-through">
                {formatRupiah(activeItem.hargaItem)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => activeItem && onSelectDetail(product, activeItem)}
              className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Detail Produk
            </button>
            <button
              type="button"
              disabled={outOfStock}
              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              {outOfStock ? "Habis" : "+ Keranjang"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ProductCatalog({
  products: propProducts,
  selectedSellerId = null,
  onClearSellerFilter,
  onEditProduct,
}: {
  products?: Product[];
  selectedSellerId?: string | null;
  onClearSellerFilter?: () => void;
  onEditProduct?: (product: Product, selectedItem: ProductItem) => void;
}) {
  const products =
    propProducts ?? (productsData as unknown as Product[]);
  // const products =
  //   propProducts ??
  //   (Array.isArray(productsData)
  //     ? (productsData as Product[])
  //     : ((productsData as ProductDatabase).products || []));

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [detailState, setDetailState] = useState<{
    product: Product;
    item: ProductItem;
  } | null>(null);
  const { searchQuery } = useDashboard();
  const activeSearch = search || searchQuery; // Combines local search + TopHeader global search

// const activeSeller = useMemo(
//     () => ALL_SELLERS.find((s) => s.idSeller === selectedSellerId) ?? null,
//     [selectedSellerId],
//   );

  const activeSeller = useMemo(() => {
    if (!selectedSellerId || !Array.isArray(sellersData)) return null;
    return sellersData.find((s) => s.idSeller === selectedSellerId) ?? null;
  }, [selectedSellerId]);


  // Filter products by idSeller first, then by category and search
  const sellerScopedProducts = useMemo(() => {
    if (!selectedSellerId) return products;
    return products.filter(
      (p) => (p as Product & { idSeller?: string }).idSeller === selectedSellerId,
    );
  }, [products, selectedSellerId]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    sellerScopedProducts.forEach((p) =>
      p.categories.forEach((c) => set.add(c.toLowerCase())),
    );
    return ["all", ...Array.from(set)];
  }, [sellerScopedProducts]);

  // const filteredProducts = useMemo(() => {
  //   return sellerScopedProducts.filter((p) => {
  //     const matchesCategory =
  //       selectedCategory === "all" ||
  //       p.categories.some((c) => c.toLowerCase() === selectedCategory);
  //     const q = search.trim().toLowerCase();
  //     const matchesSearch =
  //       !q ||
  //       p.productName.toLowerCase().includes(q) ||
  //       p.teaser.toLowerCase().includes(q);
  //     return matchesCategory && matchesSearch;
  //   });
  // }, [sellerScopedProducts, search, selectedCategory]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSeller =
        !selectedSellerId ||
        (p as Product & { idSeller?: string }).idSeller === selectedSellerId;
      const matchesCategory =
        selectedCategory === "all" ||
        p.categories.some((c) => c.toLowerCase() === selectedCategory);
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.productName.toLowerCase().includes(q) ||
        p.teaser.toLowerCase().includes(q);
      return matchesSeller && matchesCategory && matchesSearch;
    });
  }, [products, selectedSellerId, search, selectedCategory]);
  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                  active
                    ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {cat === "all" ? `Semua (${products.length})` : cat}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari produk burger, ayam..."
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none sm:w-64 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-12 text-center text-sm text-zinc-500 dark:border-zinc-800">
          Tidak ada produk yang cocok dengan pencarian Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.idProduct}
              product={product}
              onSelectDetail={(prod, item) =>
                setDetailState({ product: prod, item })
              }
            />
          ))}
        </div>
      )}

      {/* Product Detail Modal */}
      {detailState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setDetailState(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <div>
                <span className="text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {detailState.product.categories.join(" · ")}
                </span>
                <h3 className="mt-1 text-xl font-bold text-zinc-900 dark:text-zinc-100">
                  {detailState.product.productName} ({detailState.item.namaItem})
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDetailState(null)}
                aria-label="Tutup detail produk"
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Tutup ✕
              </button>
            </div>

            {/* Modal Content */}
            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {/* Left Column: Image & Variant Switcher */}
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800">
                  <img
                    src={
                      detailState.item.imagesItem?.[0] ||
                      detailState.product.productImages?.[0] ||
                      "/placeholder.jpg"
                    }
                    alt={`${detailState.product.productName} - ${detailState.item.namaItem}`}
                    className="aspect-square w-full object-cover"
                  />
                  {detailState.item.hargaDiskon > 0 && (
                    <span className="absolute right-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-bold text-white">
                      Hemat {detailState.item.nilaiDiskon}%
                    </span>
                  )}
                </div>

                {/* Switch Variant Inside Modal */}
                <div>
                  <p className="mb-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Ganti Varian Kemasan:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailState.product.productItems.map((variant) => {
                      const active = variant.idItem === detailState.item.idItem;
                      return (
                        <button
                          key={variant.idItem}
                          type="button"
                          onClick={() =>
                            setDetailState({
                              product: detailState.product,
                              item: variant,
                            })
                          }
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-zinc-950"
                              : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                          }`}
                        >
                          {variant.namaItem}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Description, Specs & Price */}
              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-4 text-sm">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Deskripsi
                    </h4>
                    <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {detailState.product.descriptions}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Spesifikasi & Penyajian
                    </h4>
                    <p className="mt-1 leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {detailState.product.specification}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
                    <div>
                      <dt className="text-zinc-500 dark:text-zinc-400">Isi / Netto</dt>
                      <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
                        {detailState.item.netto} {detailState.item.unit}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 dark:text-zinc-400">Dimensi Paket</dt>
                      <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
                        {detailState.item.dimensi}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 dark:text-zinc-400">Satuan</dt>
                      <dd className="mt-0.5 font-semibold text-zinc-900 dark:text-zinc-100">
                        {detailState.product.satuan}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-zinc-500 dark:text-zinc-400">Sisa Stok</dt>
                      <dd
                        className={`mt-0.5 font-semibold ${
                          detailState.item.stokItem > 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-500"
                        }`}
                      >
                        {detailState.item.stokItem > 0
                          ? `${detailState.item.stokItem} pack`
                          : "Habis"}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Modal Footer Price & CTA */}
                <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <div className="mb-3 flex items-baseline justify-between">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      Harga Varian
                    </span>
                    <div className="text-right">
                      {detailState.item.hargaDiskon > 0 && (
                        <span className="mr-2 text-xs text-zinc-400 line-through">
                          {formatRupiah(detailState.item.hargaItem)}
                        </span>
                      )}
                      <span className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
                        {formatRupiah(
                          Math.max(
                            0,
                            detailState.item.hargaItem - detailState.item.hargaDiskon,
                          ),
                        )}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={detailState.item.stokItem <= 0}
                    onClick={() => setDetailState(null)}
                    className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  >
                    {detailState.item.stokItem > 0
                      ? `+ Tambah ke Keranjang (${detailState.item.namaItem})`
                      : "Stok Habis"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
            {selectedSellerId && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-emerald-900 dark:text-emerald-200">
              Menampilkan Produk Toko:{" "}
              {activeSeller ? activeSeller.storeName : selectedSellerId}
            </span>
            <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
              ({selectedSellerId})
            </span>
          </div>

          {onClearSellerFilter && (
            <button
              type="button"
              onClick={onClearSellerFilter}
              className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-zinc-900 dark:text-emerald-300"
            >
              Tampilkan Semua Toko ✕
            </button>
          )}
        </div>
      )}

    </div>
  );
}
