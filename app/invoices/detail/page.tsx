"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAppSelector } from "@/lib/hooks";
import { selectInvoiceByNumber } from "@/lib/features/invoice/invoiceSlice";
import ElegantResponsiveInvoice from "../elegantInvoice";

function InvoiceDetailContent() {
  const [mounted, setMounted] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const invoiceNumber = searchParams.get("invoiceNumber") || "";
  const autoPrint = searchParams.get("autoPrint") === "true";

  const invoiceNumberParam = useMemo(() => {
    const raw = searchParams.get("invoiceNumber") ?? "";
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }, [searchParams]);

  const invoice = useAppSelector((state) =>
    selectInvoiceByNumber(state, invoiceNumberParam)
  );

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/invoices");
    }
  };

  // Mencegah perbedaan HTML antara SSR/static export dan client saat membaca Redux/localStorage
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600">
        Memuat detail invoice...
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-100 px-4 text-center">
        <p className="text-base font-semibold text-slate-800">
          Invoice{" "}
          <span className="font-mono text-indigo-600">
            {invoiceNumberParam || "-"}
          </span>{" "}
          tidak ditemukan.
        </p>
        <button
          type="button"
          onClick={handleBack}
          className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Kembali
        </button>
      </div>
    );
  }

  return( 
    <ElegantResponsiveInvoice 
      invoice={invoice} 
      onBack={handleBack} 
      autoPrint={autoPrint}
    />
)}

export default function InvoiceDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-600">
          Memuat detail invoice...
        </div>
      }
    >
      <InvoiceDetailContent />
    </Suspense>
  );
}
