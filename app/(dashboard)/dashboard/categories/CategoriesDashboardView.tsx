"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  LayoutGrid,
  PackageSearch,
  X,
  Tag,
  Save,
  Pencil,
} from "lucide-react";
import categoriesJson from "@/data/categories.json";
import { useDashboard } from "@/app/(dashboard)/dashboard/DashboardContext";
import { handleGitHubFileRequest } from "@/lib/githubFile";

export interface Category {
  id: string;
  name: string;
  href: string;
  img: string;
  description?: string;
}

export default function CategoriesDashboardView({
  categoriesPath = "data/categories.json",
}: {
  categoriesPath?: string;
}) {
  const { searchQuery = "", setSearchQuery, githubConfig } = useDashboard();

  const initialCategories: Category[] = Array.isArray(categoriesJson)
    ? (categoriesJson as Category[])
    : ((categoriesJson as { categories?: Category[] }).categories ?? []);

  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{
    text: string;
    kind: "success" | "error";
  } | null>(null);

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: "",
    href: "",
    img: "",
    description: "",
  });

  // Sync form fields whenever a category is opened for editing
  const handleOpenEditDialog = (category: Category) => {
    setSelectedCategory(category);
    setEditForm({
      name: category.name,
      href: category.href,
      img: category.img,
      description: category.description ?? "",
    });
  };

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedCategory(null);
      }
    }

    if (selectedCategory) {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCategory]);

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !editForm.name.trim()) return;

    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === selectedCategory.id
          ? {
              ...cat,
              name: editForm.name.trim(),
              href: editForm.href.trim(),
              img: editForm.img.trim(),
              description: editForm.description.trim(),
            }
          : cat,
      ),
    );

    // Clear any previous image error for this ID if URL was updated
    setFailedImages((prev) => ({ ...prev, [selectedCategory.id]: false }));
    setSelectedCategory(null);
  };

  async function handleSaveToGitHub(updatedList: Category[] = categories) {
    if (!githubConfig.token || !githubConfig.owner || !githubConfig.repo) {
      setNotice({
        text: "Isi Token, Owner, dan Repo di sidebar terlebih dahulu untuk menyimpan ke GitHub.",
        kind: "error",
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const content =
        JSON.stringify({ categories: updatedList }, null, 2) + "\n";
      await handleGitHubFileRequest(
        "PUT",
        githubConfig.token,
        {
          owner: githubConfig.owner,
          repo: githubConfig.repo,
          path: categoriesPath,
          ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
        },
        { content },
      );
      setNotice({
        text: `Data kategori berhasil disimpan ke ${categoriesPath} di GitHub!`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan data kategori ke GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800">
        <div>
          <div className="mb-1 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
            <LayoutGrid className="h-4 w-4" />
            <span>Katalog Kategori</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl dark:text-zinc-100">
            Jelajahi Semua Kategori
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Pilih kategori produk segar atau klik tombol edit untuk mengubah data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-end">
          <Link
            href="/produk"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-emerald-600 transition hover:bg-zinc-50 hover:text-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-emerald-400 dark:hover:bg-zinc-800 dark:hover:text-emerald-300"
          >
            Lihat Semua Produk
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => handleSaveToGitHub()}
            disabled={busy}
            className="rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {busy ? "Saving..." : "Save GitHub"}
          </button>
        </div>
      </div>

      {/* Result Count & Filter Reset */}
      <div className="mt-5 mb-4 flex min-h-7 items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          Menampilkan{" "}
          <strong className="text-zinc-900 dark:text-zinc-200">
            {filteredCategories.length}
          </strong>{" "}
          dari {categories.length} kategori
          {searchQuery && (
            <>
              {" "}
              untuk pencarian{" "}
              <strong className="text-emerald-600 dark:text-emerald-400">
                &ldquo;{searchQuery}&rdquo;
              </strong>
            </>
          )}
        </span>

        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Reset Filter
          </button>
        )}
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            notice.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Categories Grid */}
      {filteredCategories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="group rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all duration-200 hover:border-emerald-500/50 hover:shadow-md overflow-hidden flex flex-col dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-emerald-400/50"
              >
                {/* Wide Banner Container -> Links to products */}
                <Link
                  href={category.href}
                  className="relative w-full aspect-[16/7] bg-white p-3 flex items-center justify-center overflow-hidden border-b border-zinc-100 dark:border-zinc-800"
                >
                  {!failedImages[category.id] ? (
                    <img
                      src={category.img}
                      alt={category.name}
                      onError={() => handleImageError(category.id)}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-zinc-400">
                      <PackageSearch className="w-8 h-8 mb-1 text-emerald-600/60" />
                      <span className="text-xs font-medium">{category.name}</span>
                    </div>
                  )}
                </Link>

                {/* Card Footer -> Title links to products, Button opens Edit Dialog */}
                <div className="p-4 flex items-center justify-between bg-zinc-50/60 group-hover:bg-emerald-50/50 transition-colors dark:bg-zinc-900 dark:group-hover:bg-emerald-950/20">
                  <Link href={category.href} className="flex-1">
                    <h2 className="text-sm font-semibold text-zinc-900 group-hover:text-emerald-600 transition-colors dark:text-zinc-100 dark:group-hover:text-emerald-400">
                      {category.name}
                    </h2>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">
                      Lihat produk tersedia
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleOpenEditDialog(category)}
                    aria-label={`Edit kategori ${category.name}`}
                    title="Edit Kategori"
                    className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-emerald-500 dark:hover:text-zinc-950 dark:hover:border-emerald-500"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty Search State */
          <div className="text-center py-16 rounded-2xl border border-zinc-200 bg-white mt-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <PackageSearch className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              Kategori tidak ditemukan
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Tidak ada kategori yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
            </p>
            {setSearchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg hover:bg-emerald-500 transition dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        )}


            {/* Edit Category Dialog */}
      {selectedCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setSelectedCategory(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-category-dialog-title"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white shadow-xl overflow-hidden dark:border-zinc-800 dark:bg-zinc-900"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dialog Top Bar */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <h2
                  id="edit-category-dialog-title"
                  className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                >
                  Edit Kategori
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                  <Tag className="w-3 h-3" />
                  {selectedCategory.id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Banner Preview */}
            <div className="w-full aspect-[16/7] bg-white p-4 flex items-center justify-center border-b border-zinc-200 dark:border-zinc-800">
              {editForm.img ? (
                <img
                  src={editForm.img}
                  alt={editForm.name || "Preview"}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-zinc-400">
                  <PackageSearch className="w-9 h-9 mb-1 text-emerald-600/60" />
                  <span className="text-xs">Preview gambar</span>
                </div>
              )}
            </div>

            {/* Edit Form */}
                        <form onSubmit={handleSaveCategory} className="p-5 space-y-4">
              {/* Category ID (Read-only) */}
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                  Category ID
                </label>
                <input
                  type="text"
                  value={selectedCategory.id}
                  disabled
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-100 px-3 py-2 font-mono text-xs text-zinc-500 cursor-not-allowed dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-500"
                />
              </div>

              {/* Category Name */}
              <div>
                <label
                  htmlFor="edit-category-name"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Nama Kategori
                </label>
                <input
                  id="edit-category-name"
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Contoh: Ayam Kampung"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:bg-zinc-900 dark:focus:ring-emerald-400/20"
                />
              </div>

              {/* Category Deskripsi */}
              <div>
                <label
                  htmlFor="edit-category-description"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Deskripsi Kategori
                </label>
                <textarea
                  id="edit-category-description"
                  rows={3}
                  required
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Berbagai pilihan ayam kampung segar berkualitas."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:bg-zinc-900 dark:focus:ring-emerald-400/20"
                />
              </div>

              {/* Target Href */}
              <div>
                <label
                  htmlFor="edit-category-href"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Link Tujuan (Href)
                </label>
                <input
                  id="edit-category-href"
                  type="text"
                  required
                  value={editForm.href}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, href: e.target.value }))
                  }
                  placeholder="/produk?kategori=ayam-kampung"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:bg-zinc-900 dark:focus:ring-emerald-400/20"
                />
              </div>

              {/* Image URL */}
              <div>
                <label
                  htmlFor="edit-category-img"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  URL Gambar Banner
                </label>
                <input
                  id="edit-category-img"
                  type="url"
                  required
                  value={editForm.img}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, img: e.target.value }))
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:bg-zinc-900 dark:focus:ring-emerald-400/20"
                />
              </div>

              {/* Dialog Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="px-3.5 py-2 rounded-lg border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-500 transition dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
  </div>
  )
}