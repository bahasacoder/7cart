"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

// Muat komponen wrapper DokumenViewPdf dengan ssr: false agar aman dari error Server Next.js
const DokumenViewPdf = dynamic(() => import("./Dokumen"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[80vh] w-full items-center justify-center text-sm text-slate-500">
      Menyiapkan dokumen invoice...
    </div>
  ),
});

export default function InvoicesPage() {
  const router = useRouter();
  const selectedInvoice = undefined as ComponentProps<typeof DokumenViewPdf>["invoice"];

  return (
    <main className="min-h-screen bg-zinc-50 px-4 pt-24 pb-16">
      <DokumenViewPdf
        invoice={selectedInvoice} // <-- teruskan data invoice yang dipilih
        onBack={() => router.back()}
      />
    </main>
  );
}
