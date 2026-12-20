import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import productsData from "@/data/products.json";
import type { Product } from "@/types/product";
import ProductSlugClient from "./ProductSlugClient";

const allProducts: Product[] = Array.isArray(productsData)
  ? (productsData as Product[])
  : ((productsData as { products?: Product[] }).products ?? []);

interface PageProps {
  params: Promise<{ productSlug: string }>;
}

export async function generateStaticParams() {
  return allProducts
    .filter((product) => Boolean(product.productSlug))
    .map((product) => ({
      productSlug: product.productSlug,
    }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { productSlug } = await params;
  const product = allProducts.find(
    (p) => p.productSlug?.toLowerCase() === productSlug?.toLowerCase(),
  );

  if (!product) {
    return { title: "Produk Tidak Ditemukan | PasarBone" };
  }

  return {
    title: `${product.productName} | PasarBone`,
    description: product.teaser || product.descriptions,
    openGraph: {
      title: `${product.productName} | PasarBone`,
      description: product.teaser || product.descriptions,
      url: `https://pasarbone.com{product.productSlug}`,
      images: product.productImages?.[0] ? [product.productImages[0]] : [],
    },
  };
}

async function ProductLoader({ params }: PageProps) {
  const { productSlug } = await params;

  if (!productSlug) {
    notFound();
  }

  const product = allProducts.find(
    (p) => p.productSlug?.toLowerCase() === productSlug.toLowerCase(),
  );

  if (!product) {
    notFound();
  }

  return <ProductSlugClient product={product} />;
}

export default function ProductSlugPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-8 text-sm text-zinc-500">
          Memuat detail produk...
        </div>
      }
    >
      <ProductLoader params={params} />
    </Suspense>
  );
}
