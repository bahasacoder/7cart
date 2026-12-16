"use client";

import { Fragment, useState } from "react";
import type { ChangeEvent, FormEvent, MouseEvent } from "react";
import database from "@/data/database.json";
import { handleGitHubFileRequest } from "@/lib/githubFile";
import type { Product, ProductDatabase, ProductItem } from "@/types/product";
import AddItemDialog from "./AddItemDialog"

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

type ProductTableEditorProps = {
  initialProducts?: Product[];
  githubConfig?: {
    token: string;
    owner: string;
    repo: string;
    path: string;
    branch?: string;
  };
  onProductsUpdated?: (products: Product[]) => void;
};

type EditingVariant = {
  productId: string;
  item: ProductItem;
  isNew: boolean;
};

export default function ProductTableEditor({
  initialProducts,
  githubConfig,
  onProductsUpdated,
}: ProductTableEditorProps) {
  const [products, setProducts] = useState<Product[]>(
    initialProducts ?? ((database as ProductDatabase).products || []),
  );
  const [search, setSearch] = useState("");
  const [expandedProductId, setExpandedProductId] = useState<string | null>(
    products[0]?.idProduct ?? null,
  );
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingVariant, setEditingVariant] = useState<EditingVariant | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; kind: "success" | "error" } | null>(null);

  const filteredProducts = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.productName.toLowerCase().includes(q) ||
      p.idProduct.toLowerCase().includes(q) ||
      p.categories.some((c) => c.toLowerCase().includes(q)) ||
      p.productItems.some((item) => item.namaItem.toLowerCase().includes(q))
    );
  });

  function updateStateAndNotify(nextProducts: Product[]) {
    setProducts(nextProducts);
    onProductsUpdated?.(nextProducts);
  }

  // Simpan perubahan seluruh database ke GitHub
  async function handleCommitToGitHub() {
    if (!githubConfig?.token || !githubConfig?.owner || !githubConfig?.repo || !githubConfig?.path) {
      setNotice({
        text: "Isi Token, Owner, Repo, dan Path di sidebar terlebih dahulu untuk menyimpan ke GitHub.",
        kind: "error",
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const jsonContent = JSON.stringify({ products }, null, 2) + "\n";
      await handleGitHubFileRequest(
        "PUT",
        githubConfig.token,
        {
          owner: githubConfig.owner,
          repo: githubConfig.repo,
          path: githubConfig.path,
          ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
        },
        { content: jsonContent },
      );
      setNotice({ text: "Perubahan tabel berhasil disimpan ke GitHub!", kind: "success" });
    } catch (err) {
      setNotice({
        text: err instanceof Error ? err.message : "Gagal menyimpan ke GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  // Simpan hasil edit Produk Induk
  function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;

    const exists = products.some((p) => p.idProduct === editingProduct.idProduct);
    const nextProducts = exists
      ? products.map((p) => (p.idProduct === editingProduct.idProduct ? editingProduct : p))
      : [...products, editingProduct];

    updateStateAndNotify(nextProducts);
    setEditingProduct(null);
    setNotice({ text: "Data produk diperbarui secara lokal. Klik 'Simpan ke GitHub' untuk commit.", kind: "success" });
  }

  // Hapus Produk Induk
  function handleDeleteProduct(idProduct: string, name: string) {
    if (!window.confirm(`Hapus produk "${name}" beserta semua variannya?`)) return;
    const nextProducts = products.filter((p) => p.idProduct !== idProduct);
    updateStateAndNotify(nextProducts);
    setNotice({ text: `Produk "${name}" dihapus dari daftar.`, kind: "success" });
  }

  // Simpan hasil edit / tambah Varian Item
  function handleSaveVariant(e: React.FormEvent) {
    e.preventDefault();
    if (!editingVariant) return;

    const nextProducts = products.map((prod) => {
      if (prod.idProduct !== editingVariant.productId) return prod;
      const nextItems = editingVariant.isNew
        ? [...prod.productItems, editingVariant.item]
        : prod.productItems.map((it) =>
            it.idItem === editingVariant.item.idItem ? editingVariant.item : it,
          );
      return { ...prod, productItems: nextItems };
    });

    updateStateAndNotify(nextProducts);
    setEditingVariant(null);
    setNotice({ text: "Varian kemasan diperbarui.", kind: "success" });
  }

  // Hapus Varian Item
  function handleDeleteVariant(productId: string, idItem: string, namaItem: string) {
    if (!window.confirm(`Hapus varian "${namaItem}"?`)) return;
    const nextProducts = products.map((prod) => {
      if (prod.idProduct !== productId) return prod;
      return {
        ...prod,
        productItems: prod.productItems.filter((it) => it.idItem !== idItem),
      };
    });
    updateStateAndNotify(nextProducts);
    setNotice({ text: `Varian "${namaItem}" dihapus.`, kind: "success" });
  }

  return (
    <div className="space-y-5">
      {/* Header & Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Manajemen Tabel Produk & Varian
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Edit harga, stok, kemasan, atau tambah produk baru ke database JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setEditingProduct({
                idProduct: `PROD-${crypto.randomUUID()}`,
                productName: "",
                productSlug: "",
                productImages: [""],
                categories: ["daging"],
                teaser: "",
                descriptions: "",
                specification: "",
                satuan: "Pcs",
                productItems: [],
              })
            }
            className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            + Tambah Produk
          </button>

          <button
            type="button"
            onClick={handleCommitToGitHub}
            disabled={busy}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            {busy ? "Menyimpan..." : "Simpan ke GitHub ↗"}
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            notice.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Search Bar */}
      <div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama produk, ID, kategori, atau varian kemasan..."
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none sm:max-w-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      {/* Responsive Table Wrapper */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Total Varian</th>
                <th className="px-4 py-3">Total Stok</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredProducts.map((product) => {
                const isExpanded = expandedProductId === product.idProduct;
                const totalStock = product.productItems.reduce(
                  (sum, it) => sum + (Number(it.stokItem) || 0),
                  0,
                );

                return (
                  <Fragment key={product.idProduct}>
                    {/* Main Product Row */}
                    <tr
                      key={product.idProduct}
                      className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.productImages?.[0] || "/placeholder.jpg"}
                            alt={product.productName}
                            className="h-11 w-11 shrink-0 rounded-lg border border-zinc-200 object-cover dark:border-zinc-700"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                              {product.productName || "(Tanpa Nama)"}
                            </p>
                            <p className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                              {product.idProduct}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {product.categories.map((cat: string) => (
                            <span
                              key={cat}
                              className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-medium text-zinc-700 dark:text-zinc-300">
                        {product.productItems.length} kemasan
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            totalStock > 0
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {totalStock} {product.satuan}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedProductId(isExpanded ? null : product.idProduct)
                            }
                            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                          >
                            {isExpanded ? "Tutup Varian ▲" : "Varian ▼"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingProduct({ ...product })}
                            className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteProduct(product.idProduct, product.productName)
                            }
                            className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Nested Variants Sub-Table */}
                    {isExpanded && (
                      <tr key={`${product.idProduct}-variants`}>
                        <td
                          colSpan={5}
                          className="bg-zinc-50/70 px-4 py-4 dark:bg-zinc-950/60"
                        >
                          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                            <div className="mb-3 flex items-center justify-between">
                              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                                Daftar Varian Kemasan — {product.productName}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingVariant({
                                    productId: product.idProduct,
                                    isNew: true,
                                    item: {
                                      idItem: `ITEM-${crypto.randomUUID().slice(0, 8)}`,
                                      namaItem: "",
                                      imagesItem: [product.productImages?.[0] || ""],
                                      size: "",
                                      unit: "pcs",
                                      netto: "",
                                      dimensi: "10cm x 10cm x 10cm",
                                      hargaItem: 150000,
                                      hargaDiskon: 0,
                                      nilaiDiskon: 0,
                                      stokItem: 15,
                                      fitur: ["premium"],
                                    },
                                  })
                                }
                                className="rounded-lg bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                              >
                                + Tambah Varian
                              </button>
                            </div>
                            {editingVariant && (() => {
                              const activeProduct = products.find(
                                (p) => p.idProduct === editingVariant.productId,
                              );

                              return (
                                <AddItemDialog
                                  key={`${editingVariant.productId}-${editingVariant.item.idItem}`}
                                  open={true}
                                  productName={activeProduct?.productName ?? "Produk"}
                                  defaultImage={activeProduct?.productImages?.[0] ?? ""}
                                  initialItem={editingVariant.isNew ? null : editingVariant.item}
                                  onClose={() => setEditingVariant(null)}
                                  onSave={(savedItem, isNew) => {
                                    const nextProducts = products.map((prod) => {
                                      if (prod.idProduct !== editingVariant.productId) return prod;
                                      const nextItems = isNew
                                        ? [...prod.productItems, savedItem]
                                        : prod.productItems.map((it) =>
                                            it.idItem === savedItem.idItem ? savedItem : it,
                                          );
                                      return { ...prod, productItems: nextItems };
                                    });

                                    updateStateAndNotify(nextProducts);
                                    setEditingVariant(null);
                                    setNotice({
                                      text: isNew
                                        ? `Varian "${savedItem.namaItem}" ditambahkan. Klik 'Simpan ke GitHub' untuk commit.`
                                        : `Varian "${savedItem.namaItem}" diperbarui.`,
                                      kind: "success",
                                    });
                                  }}
                                />
                              );
                            })()}

                            {product.productItems.length === 0 ? (
                              <p className="py-4 text-center text-xs text-zinc-500">
                                Belum ada varian kemasan untuk produk ini.
                              </p>
                            ) : (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-zinc-200 text-[11px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                                      <th className="pb-2">Varian</th>
                                      <th className="pb-2">Netto / Dimensi</th>
                                      <th className="pb-2">Harga</th>
                                      <th className="pb-2">Diskon</th>
                                      <th className="pb-2">Stok</th>
                                      <th className="pb-2 text-right">Aksi</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800"> 
                                    {product.productItems.map((item: ProductItem) => (
                                      <tr key={item.idItem}>
                                        <td className="py-2.5">
                                          <div className="flex items-center gap-2.5">
                                            <img
                                              src={item.imagesItem?.[0] || "/placeholder.jpg"}
                                              alt={item.namaItem}
                                              className="h-9 w-9 rounded-md border border-zinc-200 object-cover dark:border-zinc-700"
                                            />
                                            <div>
                                              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                                {item.namaItem}
                                              </p>
                                              <p className="font-mono text-[10px] text-zinc-400">
                                                {item.idItem}
                                              </p>
                                            </div>
                                          </div>
                                        </td>
                                        <td className="py-2.5 text-zinc-600 dark:text-zinc-300">
                                          {item.netto} {item.unit} · {item.dimensi}
                                        </td>
                                        <td className="py-2.5 font-semibold text-zinc-900 dark:text-zinc-100">
                                          {formatRupiah(item.hargaItem)}
                                        </td>
                                        <td className="py-2.5 text-zinc-600 dark:text-zinc-300">
                                          {item.hargaDiskon > 0
                                            ? `${formatRupiah(item.hargaDiskon)} (${item.nilaiDiskon}%)`
                                            : "-"}
                                        </td>
                                        <td className="py-2.5 font-medium text-zinc-800 dark:text-zinc-200">
                                          {item.stokItem}
                                        </td>
                                        <td className="py-2.5 text-right">
                                          <div className="flex items-center justify-end gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setEditingVariant({
                                                  productId: product.idProduct,
                                                  isNew: false,
                                                  item: { ...item },
                                                } as EditingVariant)
                                              }
                                              className="rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                            >
                                              Edit
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleDeleteVariant(
                                                  product.idProduct,
                                                  item.idItem,
                                                  item.namaItem,
                                                )
                                              }
                                              className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                                            >
                                              Hapus
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-zinc-500">
                    Tidak ada produk yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Edit Produk Induk */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setEditingProduct(null)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Edit Detail Produk
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Nama Produk</span>
                <input
                  required
                  value={editingProduct.productName}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      productName: e.target.value,
                      productSlug: e.target.value
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9]+/g, "-"),
                    })
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block space-y-1">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    Kategori (pisahkan koma)
                  </span>
                  <input
                    value={editingProduct.categories.join(", ")}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        categories: e.target.value
                          .split(",")
                          .map((c) => c.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">Satuan</span>
                  <input
                    value={editingProduct.satuan}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, satuan: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  URL Gambar Utama
                </span>
                <input
                  value={editingProduct.productImages[0] ?? ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      productImages: [e.target.value],
                    })
                  }
                  placeholder="https://..."
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Teaser Singkat</span>
                <input
                  value={editingProduct.teaser}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, teaser: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Deskripsi</span>
                <textarea
                  rows={3}
                  value={editingProduct.descriptions}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, descriptions: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Spesifikasi & Penyajian
                </span>
                <textarea
                  rows={3}
                  value={editingProduct.specification}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, specification: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-medium dark:border-zinc-700"
              >
                Batal
              </button>
              <button
                type="submit"
                 className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950"
              >
                Simpan Produk
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

