"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { deleteInvoice } from "@/lib/features/invoice/invoiceSlice";
import DokumenViewPdf  from "./Dokumen"
import ElegantResponsiveInvoice from "./elegantInvoice"; // Pastikan Anda memiliki komponen ini untuk menampilkan invoice dengan template elegan

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
// Muat komponen wrapper DokumenViewPdf dengan ssr: false agar aman dari error Server Next.js
const DokumenViewPdf = dynamic(() => import("./Dokumen"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[80vh] w-full items-center justify-center text-sm text-slate-500">
      Menyiapkan dokumen invoice...
    </div>
  ),
});

import {
  Search,
  FileText,
  Eye,
  Trash2,
  Calendar,
  ShoppingBag,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Printer,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function InvoicesPage() {
   const dispatch = useAppDispatch();
  const invoiceItems = useAppSelector((state) => state.invoice.items) ?? [];

  const [isMounted, setIsMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

      return (
        <main className="min-h-screen bg-zinc-50 px-4 pt-24 pb-16">
          <DokumenViewPdf 
            data={selectedInvoice}
            qrDataUrl=""
            logoUrl=""
          />
      </main>
      )
};


