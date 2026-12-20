import { Suspense } from "react";
import Link from "next/link";
import CategoryProductGrid from "@/components/CategoryProductGrid";
import { Product } from "@/types/product";
import productsData from "@/data/products.json";

const allProducts: Product[] = Array.isArray(productsData)
  ? (productsData as Product[])
  : ((productsData as { products?: Product[] }).products ?? []);

function AllCategoriesContent() {
  const uniqueCategories = Array.from(
    new Set(
      allProducts.flatMap((p) =>
        (p.categories ?? []).map((c) => c.toLowerCase().trim()).filter(Boolean)
      )
    )
  );

  const categoryCounts = allProducts.reduce<Record<string, number>>(
    (acc, product) => {
      const normalizedCats = new Set(
        (product.categories ?? [])
          .map((c) => c.toLowerCase().trim())
          .filter(Boolean)
      );
      normalizedCats.forEach((cat) => {
        acc[cat] = (acc[cat] ?? 0) + 1;
      });
      return acc;
    },
    {}
  );

  return (
    <div className="max-w-7xl mx-auto">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
        <ol className="flex items-center space-x-2">
          <li>
            <Link href="/" className="hover:text-emerald-600 transition">
              Beranda
            </Link>
          </li>
          <li>/</li>
          <li className="font-semibold text-slate-800">Semua Kategori</li>
        </ol>
      </nav>

      {/* Header Semua Kategori */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-100 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 mb-2">
              Katalog Lengkap
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Semua Produk &amp; Kategori
            </h1>
            <p className="text-slate-600 mt-1 text-sm sm:text-base">
              Menampilkan seluruh{" "}
              <span className="font-medium text-slate-800">
                {allProducts.length} produk
              </span>{" "}
              dari {uniqueCategories.length} kategori tersedia.
            </p>
          </div>

          {/* Navigasi Pill Kategori */}
          <div className="flex flex-wrap gap-2">
            {/* Pill Aktif: Semua Kategori */}
            <Link
              href="/category"
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-emerald-600 text-white shadow-sm transition"
            >
              Semua ({allProducts.length})
            </Link>

            {uniqueCategories.map((cat) => (
              <Link
                key={cat}
                href={`/category/${encodeURIComponent(cat)}`}
                className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium capitalize bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
              >
                {cat} ({categoryCounts[cat] ?? 0})
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Grid Semua Produk */}
      <CategoryProductGrid products={allProducts} />
    </div>
  );
}

function AllCategoriesSkeleton() {
  return (
    <div className="max-w-7xl mx-auto animate-pulse">
      <div className="h-4 w-48 bg-slate-200 rounded mb-6" />
      <div className="bg-white rounded-2xl p-8 border border-slate-100 mb-8">
        <div className="h-6 w-32 bg-slate-200 rounded-full mb-3" />
        <div className="h-8 w-64 bg-slate-200 rounded mb-2" />
        <div className="h-4 w-96 bg-slate-200 rounded" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-100 p-4 h-80"
          >
            <div className="w-full h-44 bg-slate-200 rounded-xl mb-4" />
            <div className="h-5 w-3/4 bg-slate-200 rounded mb-2" />
            <div className="h-4 w-1/2 bg-slate-200 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AllCategoriesPage() {
  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <Suspense fallback={<AllCategoriesSkeleton />}>
        <AllCategoriesContent />
      </Suspense>
    </main>
  );
}
