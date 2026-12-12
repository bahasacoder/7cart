"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { useReactToPrint } from "react-to-print";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Printer, Share2, Loader2 } from "lucide-react"
import PbcLogo from "@/public/pbc-logo.svg";
import { useAppSelector } from "@/lib/hooks";
import { RootState } from "@/lib/store";
import { formatTanggalWITA } from "@/actions/generalFunctions"

interface InvoiceProps {
  invoice?: any;
  invoiceNumberParam?: string;
  autoPrint?: boolean; // <-- Tambahkan prop ini
  onBack?: () => void;
}

export default function ElegantResponsiveInvoice({
  invoice: invoiceProp,
  invoiceNumberParam,
  autoPrint = false,
  onBack,
}: InvoiceProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const hasAutoTriggered = useRef(false); // Cegah pemanggilan ganda

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 1. Ambil data dari invoiceSlice (prioritas utama jika sudah tersimpan)
  const invoiceFromSlice = useAppSelector((state: RootState) => {
    if (invoiceProp || !invoiceNumberParam) return undefined;
    const list = state.invoice?.items ?? [];
    return list.find(
      (item: any) =>
        item.invoiceNumber === invoiceNumberParam ||
        item.id === invoiceNumberParam ||
        item.idCheckout === invoiceNumberParam
    );
  });

  // 2. Ambil data dari checkoutSlice sebagai fallback (jika user cetak sebelum clearCheckout)
  const checkoutState = useAppSelector((state: RootState) => state.checkout);

  const activeInvoice = isMounted
    ? (invoiceProp ?? invoiceFromSlice)
    : invoiceProp;

  const hasCheckoutFallback =
    isMounted && !activeInvoice && (checkoutState?.items?.length ?? 0) > 0;

  const invoiceRef = useRef<HTMLDivElement>(null);

  // Metadata Nota
  const invoiceNumber =
    activeInvoice?.invoiceNumber ||
    (hasCheckoutFallback ? checkoutState.idCheckout : "") ||
    invoiceNumberParam ||
    "-";

  const invoiceDate =
    activeInvoice?.invoiceDate ||
    activeInvoice?.createdAt ||
    (isMounted ? new Date().toLocaleDateString("id-ID") : "-");

  const expireDate = activeInvoice?.expireDate || "-";

  // Info Pelanggan
  const clientInfo = {
    name:
      activeInvoice?.personalInfo?.fullName ||
      activeInvoice?.customerName ||
      "-",
    phone:
      activeInvoice?.shippingAddress?.phone ||
      activeInvoice?.personalInfo?.phone ||
      "-",
    email: activeInvoice?.personalInfo?.email || "-",
    address:
      activeInvoice?.shippingAddress?.streetAddress ||
      activeInvoice?.personalInfo?.streetAddress ||
      "-",
  };

  // Gabungkan items dari activeInvoice atau fallback ke checkoutSlice
  const rawItems = Array.isArray(activeInvoice?.items)
    ? activeInvoice.items
    : hasCheckoutFallback
    ? checkoutState.items
    : [];

  const mappedItems = rawItems.map((item: any, idx: number) => {
    const unitPrice = Number(
      item.hargaItem ?? item.price ?? item.unitPrice ?? 0
    );
    const discountPerUnit = Number(item.hargaDiskon ?? 0);
    const quantity = Number(item.quantity ?? 1);
    const lineTotal =
      item.totalHargaList !== undefined
        ? Number(item.totalHargaList)
        : (unitPrice - discountPerUnit) * quantity;

     const resolvedName =
      item.productName && item.namaItem && item.productName !== item.namaItem
        ? `${item.productName} (${item.namaItem})`
        : item.productName ||
          item.namaItem ||
          item.name ||
          item.title ||
          item.description ||
          "Item-Produk";

    return {
      id: item.id || item.idList || idx,
      sl: String(idx + 1).padStart(2, "0"),
      productName: resolvedName,
      description: resolvedName,
      unitPrice,
      discountPerUnit,
      quantity,
      lineTotal,
    };
  });

  // Kalkulasi Finansial (Sinkron dengan properti checkoutSlice & invoiceSlice)
  const subtotal =
    activeInvoice?.subtotal !== undefined
      ? Number(activeInvoice.subtotal)
      : hasCheckoutFallback
      ? Number(checkoutState.summary?.grandTotalItem ?? 0)
      : mappedItems.reduce(
          (acc: number, item: any) => acc + item.unitPrice * item.quantity,
          0
        );

  const totalDiscount =
    activeInvoice?.totalDiscount !== undefined
      ? Number(activeInvoice.totalDiscount)
      : activeInvoice?.discount !== undefined
      ? Number(activeInvoice.discount)
      // : hasCheckoutFallback &&
      //   checkoutState.summary?.totalHargaDiskon !== undefined
      // ? Number(checkoutState.summary.totalHargaDiskon)
      : mappedItems.reduce(
          (acc: number, item: any) => acc + item.discountPerUnit * item.quantity,
          0
        );
  const shippingCost = Number(
    activeInvoice?.shippingCost ??
      activeInvoice?.biayaPengiriman ??
      (hasCheckoutFallback ? checkoutState.biayaPengiriman : 0)
  );

  const serviceFee = Number(
    activeInvoice?.biayaLayanan ??
      (hasCheckoutFallback ? checkoutState.biayaLayanan : 0)
  );

  const tax = Number(
    activeInvoice?.biayaPajak ??
      activeInvoice?.tax ??
      (hasCheckoutFallback ? checkoutState.biayaPajak : 0)
  );

  const grandTotal =
    activeInvoice?.grandTotal !== undefined ||
    activeInvoice?.totalAmount !== undefined ||
    activeInvoice?.totalPayable !== undefined
      ? Number(
          activeInvoice?.grandTotal ??
            activeInvoice?.totalAmount ??
            activeInvoice?.totalPayable
        )
      : hasCheckoutFallback
      ? Number(checkoutState.totalPayable)
      : subtotal - totalDiscount + shippingCost + serviceFee + tax;

  const paymentMethod = activeInvoice?.paymentMethod || "Transfer / Tunai";
  const statusLabel =
    activeInvoice?.status || (hasCheckoutFallback ? "MENUNGGU PEMBAYARAN" : "LUNAS");

  const formatRupiah = (number: number): string => {
    const rounded = Math.round(Number(number) || 0);
    return "Rp " + rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  
  useEffect(() => {
    if (!isMounted || !autoPrint || hasAutoTriggered.current) return;

    // Pastikan data invoice sudah ter-load sebelum mencetak/unduh PDF
    if (activeInvoice || hasCheckoutFallback) {
      hasAutoTriggered.current = true;

      // Beri jeda singkat 500ms agar logo & QR code selesai dirender sempurna
      const timer = setTimeout(() => {
        handlePrint(); // Membuka dialog Print / Save as PDF otomatis
        // Atau ganti dengan handleDownloadDirectPdf() jika ingin langsung download file .pdf tanpa dialog print
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [isMounted, autoPrint, activeInvoice, hasCheckoutFallback]);

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: `Invoice-${
      activeInvoice?.invoiceNumber ||
      (hasCheckoutFallback ? checkoutState.idCheckout : "") ||
      invoiceNumberParam ||
      "PasarBone"
    }`,
  });

  // FUNGSI GENERATE & SHARE PDF
  const handleSharePdf = async () => {
    if (!invoiceRef.current || isSharing) return;
    setIsSharing(true);

    try {
      // Dynamic import agar tidak membebani SSR
      const html2canvas = (await import("html2canvas-pro")).default;
      const { jsPDF } = await import("jspdf");

      const element = invoiceRef.current;

      // Render elemen HTML invoice menjadi canvas resolusi tinggi
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");

      // Ukuran kertas A4 dalam milimeter (210 x 297 mm)
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgProps = pdf.getImageProperties(imgData);
      const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

      let heightLeft = imgHeight;
      let position = 0;

      // Tambahkan halaman pertama
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;

      // Tambahkan halaman lanjutan jika konten melebihi 1 halaman A4
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      const safeFileName = `Invoice-${
        invoiceNumber !== "-" ? invoiceNumber : "PasarBone"
      }.pdf`;
      const pdfBlob = pdf.output("blob");
      const pdfFile = new File([pdfBlob], safeFileName, {
        type: "application/pdf",
      });

      const shareText = `Invoice ${invoiceNumber} - PasarBone\nPelanggan: ${clientInfo.name}\nTotal Tagihan: ${formatRupiah(grandTotal)}`;

      // Cek apakah browser mendukung Web Share API untuk file PDF
      if (
        typeof navigator !== "undefined" &&
        navigator.canShare &&
        navigator.canShare({ files: [pdfFile] })
      ) {
        await navigator.share({
          title: safeFileName,
          text: shareText,
          files: [pdfFile],
        });
      } else {
        // Fallback Desktop: Unduh PDF otomatis & buka WhatsApp / salin teks
        pdf.save(safeFileName);
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(shareText);
        }
        alert(
          `Browser ini belum mendukung fitur berbagi file langsung.\nFile "${safeFileName}" telah diunduh dan detail invoice disalin ke clipboard.`
        );
      }
    } catch (error: any) {
      // Abaikan error jika user membatalkan dialog share (AbortError)
      if (error?.name !== "AbortError") {
        console.error("Gagal membagikan PDF invoice:", error);
        alert("Terjadi kendala saat membuat PDF. Silakan gunakan tombol Cetak A4 / Save PDF.");
      }
    } finally {
      setIsSharing(false);
    }
  };

  const qrPaymentPayload = JSON.stringify({
    invoice: invoiceNumber,
    amount: grandTotal,
    customer: clientInfo.name,
  });

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 font-sans antialiased text-slate-800">
      {/* ACTION BAR (Tidak ikut tercetak) */}
      <div className="mx-auto max-w-4xl mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-900"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </button>
          )}
          <span className="text-sm font-medium text-slate-500">
            Ukuran Kertas: A4
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* TOMBOL SHARE PDF */}
          <button
            type="button"
            onClick={handleSharePdf}
            disabled={isSharing}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-100 transition-all duration-200 hover:bg-emerald-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSharing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyiapkan PDF...
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                Bagikan PDF
              </>
            )}
          </button>

          {/* TOMBOL CETAK A4 */}
          <button
            type="button"
            onClick={() => handlePrint()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-100 transition-all duration-200 hover:bg-indigo-700 active:scale-95"
          >
            <Printer className="w-4 h-4" />
            Cetak A4 / Save PDF
          </button>
        </div>
      </div>

      {/* TARGET CETAK A4 */}
      <div
        ref={invoiceRef}
        className="max-w-4xl mx-auto bg-white p-6 sm:p-12 shadow-xl border border-slate-100 rounded-2xl print:shadow-none print:border-none print:p-0"
      >
        {/* 1. Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pb-8 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shadow-md shrink-0 overflow-hidden bg-white">
              <Image
                src={PbcLogo}
                alt="PasarBone Logo"
                width={56}
                height={56}
                className="size-full object-contain"
              />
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
                <span className="font-mono font-bold text-slate-800">
                  {invoiceNumber}
                </span>
              </p>
              <p>
                <span className="text-slate-400">Tanggal:</span> {formatTanggalWITA(invoiceDate)}
              </p>
              {expireDate !== "-" && (
                <p>
                  <span className="text-slate-400">Jatuh Tempo:</span>{" "}
                  {formatTanggalWITA(expireDate)}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 2. Customer Info Box */}
        <div className="my-8 max-w-md bg-slate-50 rounded-2xl p-5 sm:p-6 border border-slate-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3">
            Ditagihkan Kepada :
          </h3>
          <div className="space-y-1.5 text-sm font-medium text-slate-600">
            <p className="text-slate-900 font-bold text-base">
              {clientInfo.name}
            </p>
            <p>Telepon: {clientInfo.phone}</p>
            {clientInfo.email !== "-" && (
              <p className="break-all">Email: {clientInfo.email}</p>
            )}
            <p>Alamat: {clientInfo.address}</p>
          </div>
        </div>

        {/* 3. Status Logistik */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100/80 mb-8">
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
              {mappedItems.length === 0 ? (
                <div className="py-6 px-5 text-center text-sm text-slate-400">
                  {isMounted ? "Tidak ada item pada invoice ini." : "Memuat item..."}
                </div>
              ) : (
                mappedItems.map((item: any, index: number) => (
                  <div
                    key={item.id || index}
                    className="grid grid-cols-12 text-sm py-3.5 px-5 items-center font-medium"
                  >
                    <div className="col-span-1 text-slate-400">
                      {item.sl ?? index + 1}
                    </div>
                    <div className="col-span-5 text-slate-800 font-semibold pr-2">
                      {item.productName || item.namaItem || "Produk"}
                    </div>
                    <div className="col-span-2 text-right text-slate-600">
                      {formatRupiah(Number(item.unitPrice || 0))}
                    </div>
                    <div className="col-span-2 text-center text-slate-600">
                      {item.quantity}
                    </div>
                    <div className="col-span-2 text-right text-slate-900 font-bold">
                      {formatRupiah(
                        Number(item.unitPrice || 0) * Number(item.quantity || 0)
                      )}
                    </div>
                  </div>
                ))
              )}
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
              <p className="uppercase">{paymentMethod} — <span className="font-mono font-semibold text-slate-700"></span></p>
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

            {totalDiscount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Diskon</span>
                <span className="font-semibold text-slate-800">-{formatRupiah(totalDiscount)}</span>
              </div>
            )}  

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
              <span className="text-lg font-black text-emerald-700">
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

