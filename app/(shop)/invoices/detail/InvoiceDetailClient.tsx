"use client";

import React, { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAppSelector } from "@/lib/hooks";
import { selectInvoiceByNumber } from "@/lib/features/invoice/invoiceSlice";
import ElegantResponsiveInvoice from "../elegantInvoice";

export default function InvoiceDetailClient() {
  const params = useParams<{ invoiceNumber: string }>();
  const router = useRouter();

  const invoiceNumberParam = useMemo(() => {
    const raw = params?.invoiceNumber ?? "";
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }, [params?.invoiceNumber]);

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

  if (!invoice) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-100 px-4 text-center">
        <p className="text-base font-semibold text-slate-800">
          Invoice{" "}
          <span className="font-mono text-indigo-600">{invoiceNumberParam}</span>{" "}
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

  return <ElegantResponsiveInvoice invoice={invoice} onBack={handleBack} />;
}
