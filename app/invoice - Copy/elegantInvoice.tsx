"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { useReactToPrint } from "react-to-print";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Printer } from "lucide-react";
import PbcLogo from '@/public/pbc-logo.svg'

import { useSelector, TypedUseSelectorHook } from 'react-redux';
// If you have a RootState type, replace 'any' with 'RootState'.
const useAppSelector: TypedUseSelectorHook<any> = useSelector;


interface InvoiceProps {
  invoice?: any;
  invoiceNumberParam?: string;
  onBack?: () => void;
}

export default function ElegantResponsiveInvoice({
  invoice: invoiceProp,
  invoiceNumberParam,
  onBack,
}: InvoiceProps) {
  const invoiceFromSlice = useAppSelector((state) =>
    selectInvoiceByNumber(state, invoiceNumberParam)
  );
  const invoice = invoiceProp ?? invoiceFromSlice;

  const invoiceRef = useRef<HTMLDivElement>(null);

  // Petakan data dari props Redux ke struktur invoice (dengan fallback aman)
  const invoiceNumber = invoice?.invoiceNumber || "INV-2026-0004";
  const invoiceDate =
    invoice?.invoiceDate ||
    invoice?.createdAt ||
    new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const clientInfo = {
    name:
      invoice?.personalInfo?.fullName ||
      invoice?.customerName ||
      "Client Corporation Ltd",
    phone:
      invoice?.shippingAddress?.phone ||
      invoice?.personalInfo?.phone ||
      "-",
    email: invoice?.personalInfo?.email || "-",
    address:
      invoice?.shippingAddress?.streetAddress ||
      invoice?.personalInfo?.streetAddress ||
      "-",
  };
  
  // Normalisasi daftar produk dari struktur cart/checkout Anda
  const rawItems = Array.isArray(invoice?.items) ? invoice.items : [];
  const mappedItems =
    rawItems.length > 0
      ? rawItems.map((item: any, idx: number) => ({
          sl: String(idx + 1).padStart(2, "0"),
          description: item.productName || item.namaItem || item.description || "Item-Produk",
          unitPrice: Number(item.hargaItem ?? item.price ?? item.unitPrice ?? 0),
          quantity: Number(item.quantity ?? 1),
        }))
      : [
          { sl: "01", description: "Premium UI/UX Design Kit", unitPrice: 450000, quantity: 1 },
        ];

  const subtotal =
    invoice?.subtotal !== undefined
      ? Number(invoice.subtotal)
      : mappedItems.reduce((acc: number, item: any) => acc + item.unitPrice * item.quantity, 0);

  const shippingCost = Number(invoice?.shippingCost ?? invoice?.biayaPengiriman ?? 0);
  // const tax = Number(invoice?.biayaPajak ?? subtotal * 0.11);
  const tax = Number(invoice?.biayaPajak ?? invoice?.tax ?? 0);
  const grandTotal =
    invoice?.grandTotal !== undefined || invoice?.totalAmount !== undefined
      ? Number(invoice?.grandTotal ?? invoice?.totalAmount)
      : subtotal + shippingCost + tax;

  const paymentMethod = invoice?.paymentMethod || "Transfer Bank";
  const statusLabel = invoice?.status || "LUNAS";

  const formatRupiah = (number: number): string => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number);
  };  

  // Membuat string data dinamis atau link gateway pembayaran untuk dimasukkan ke dalam QR Code
 const qrPaymentPayload = JSON.stringify({
    invoice: invoiceNumber,
    amount: grandTotal,
    customer: clientInfo.name,
  });

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: `Invoice-${invoiceNumber}`,
  });


  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 font-sans antialiased text-slate-800">
      {/* CSS Injection khusus untuk mengatur ukuran kertas A4 dan margin cetak */}
      <style>{`
        @media print {
          @page { 
            size: A4 portrait; 
            margin: 15mm; 
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>

      {/* ACTION BAR (Tidak ikut tercetak) */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-wrap justify-between items-center gap-3 bg-white p-4 rounded-xl shadow-sm border border-slate-200 print:hidden">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 hover:border-slate-900 text-slate-700 text-sm font-semibold rounded-xl transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </button>
          )}
          <span className="text-sm font-medium text-slate-500">
            Ukuran Kertas: A4
          </span>
        </div>

        <button
          type="button"
          onClick={() => handlePrint()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-100 transition-all duration-200 active:scale-95"
        >
          <Printer className="w-4 h-4" />
          Cetak A4 / Save PDF
        </button>
      </div>

      {/* TARGET CETAK A4 (Semua elemen invoice berada di dalam div ini) */}
      <div
        ref={invoiceRef}
        className="max-w-4xl mx-auto bg-white p-6 sm:p-12 shadow-xl border border-slate-100 rounded-2xl print:shadow-none print:border-none print:p-0"
      >
        {/* 1. Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pb-8 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shadow-md shrink-0">
              <span className="text-white font-black tracking-wider text-lg sm:text-xl">
                <Image
                      src={PbcLogo}
                      alt='PasarBone Logo'
                      width={20}
                      height={20}
                      className='size-full object-contain'
                />
              </span>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 uppercase">
                PasarBone
              </h1>
              <p className="text-xs font-medium tracking-wide text-slate-400 mt-0.5">
                Dari Bone &amp; Untuk Bone
              </p>
            </div>
          </div>

          <div className="sm:text-right w-full sm:w-auto">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 uppercase mb-2">
              Invoice
            </h2>
            <div className="flex flex-col sm:items-end text-sm text-slate-500 font-medium space-y-1">
              <p>
                <span className="text-slate-400">No:</span>{" "}
                <span className="font-mono font-bold text-slate-800">{invoiceNumber}</span>
              </p>
              <p>
                <span className="text-slate-400">Tanggal:</span> {invoiceDate}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Customer Info Box */}
        <div className="my-8 max-w-md bg-slate-50 rounded-2xl p-5 sm:p-6 border border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3">
            Ditagihkan Kepada :
          </h3>
          <div className="space-y-1.5 text-sm font-medium text-slate-600">
            <p className="text-slate-900 font-bold text-base">{clientInfo.name}</p>
            <p>Telepon: {clientInfo.phone}</p>
            {clientInfo.email !== "-" && (
              <p className="break-all">Email: {clientInfo.email}</p>
            )}
            <p>Alamat: {clientInfo.address}</p>
          </div>
        </div>

        {/* 3. Status Logistik */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100/80">
          <div>
            <span className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-0.5">
              Tanggal Nota
            </span>
            <span className="font-bold text-slate-700 text-sm">{invoiceDate}</span>
          </div>
          <div>
            <span className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-0.5">
              Metode Pembayaran
            </span>
            <span className="font-bold text-slate-700 text-sm uppercase">{paymentMethod}</span>
          </div>
          <div className="sm:text-right">
            <span className="block text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1">
              Status
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
              {statusLabel}
            </span>
          </div>
        </div>

        {/* 4. Table Items */}
        <div className="mt-8 overflow-x-auto rounded-xl border border-slate-100">
          <div className="min-w-[540px]">
            <div className="grid grid-cols-12 bg-slate-900 text-white font-semibold text-xs tracking-wider uppercase py-3.5 px-5">
              <div className="col-span-1">No</div>
              <div className="col-span-5">Deskripsi Produk</div>
              <div className="col-span-2 text-right">Harga</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            <div className="divide-y divide-slate-100 bg-white">
              {mappedItems.map((item: any, index: number) => (
                <div
                  key={index}
                  className="grid grid-cols-12 text-sm py-3.5 px-5 items-center font-medium"
                >
                  <div className="col-span-1 text-slate-400">{item.sl}</div>
                  <div className="col-span-5 text-slate-800 font-semibold pr-2">
                    {item.productName || item.namaItem || "Produk"}
                  </div>
                  <div className="col-span-2 text-right text-slate-600">
                    {formatRupiah(item.unitPrice)}
                  </div>
                  <div className="col-span-2 text-center text-slate-600">
                    {item.quantity}
                  </div>
                  <div className="col-span-2 text-right text-slate-900 font-bold">
                    {formatRupiah(item.unitPrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. Bottom Panel: Pembayaran & QR Code (Kiri) + Rincian Total (Kanan) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-8 pt-6 border-t border-slate-100 items-start">
          {/* SISI KIRI: Metode Pembayaran & QR Code */}
          <div className="md:col-span-7 bg-slate-50 rounded-2xl p-5 border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="bg-white border border-slate-200 p-2.5 rounded-xl shrink-0 flex items-center justify-center shadow-2xs">
              <QRCodeSVG
                value={qrPaymentPayload}
                size={84}
                bgColor="#ffffff"
                fgColor="#0f172a"
                level="M"
              />
            </div>
            <div className="text-xs text-slate-500 space-y-1">
              <p className="font-bold text-slate-800 text-sm">Verifikasi &amp; Pembayaran</p>
              <p>Bank Central Mandiri — <span className="font-mono font-semibold text-slate-700">123-4567-890</span></p>
              <p className="text-[11px] leading-relaxed text-slate-400 pt-1">
                Pindai kode QR untuk memverifikasi keaslian invoice atau menyelesaikan pembayaran sesuai total tagihan.
              </p>
            </div>
          </div>

          {/* SISI KANAN: Ringkasan Total */}
          <div className="md:col-span-5 bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-800">{formatRupiah(subtotal)}</span>
            </div>

            {shippingCost > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Ongkos Kirim</span>
                <span className="font-semibold text-slate-800">{formatRupiah(shippingCost)}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-600">
              <span>Pajak (PPN)</span>
              <span className="font-semibold text-slate-800">{formatRupiah(tax)}</span>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-900">Grand Total</span>
              <span className="text-lg font-black text-indigo-600">
                {formatRupiah(grandTotal)}
              </span>
            </div>
          </div>
        </div>

        
         {/* CATATAN FOOTER: Selalu berada di bagian paling bawah halaman */}
        <div className="mt-16 pt-6 border-t border-dashed border-slate-200 text-center">
          <p className="text-sm font-semibold tracking-wide text-slate-800 uppercase">
            Terima kasih telah menggunakan layanan kami
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Jika Anda memiliki pertanyaan mengenai invoice ini, silakan hubungi kontak di atas.
          </p>
        </div>
      </div>
    </div>
  );
}
function selectInvoiceByNumber(state: any, invoiceNumberParam: string | undefined): any {
  if (!invoiceNumberParam || !state || typeof state !== "object") return undefined;

  const visited = new WeakSet<object>();
  const findInvoice = (value: any): any => {
    if (!value || typeof value !== "object" || visited.has(value)) return undefined;
    visited.add(value);

    if (
      !Array.isArray(value) &&
      String(value.invoiceNumber ?? value.invoice_number ?? "") === invoiceNumberParam
    ) {
      return value;
    }

    for (const child of Object.values(value)) {
      const match = findInvoice(child);
      if (match) return match;
    }

    return undefined;
  };

  return findInvoice(state);
}

