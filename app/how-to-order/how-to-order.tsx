"use client";

import React from "react";
import Link from "next/link";
import {
  ShoppingBag,
  ShoppingCart,
  CheckSquare,
  CreditCard,
  FileDown,
  MessageCircle,
  ArrowRight,
  Info,
  ShieldCheck,
} from "lucide-react";

const ORDER_STEPS = [
  {
    step: "01",
    title: "Pilih Produk & Tambahkan ke Keranjang",
    description:
      "Telusuri katalog produk kami, tentukan jumlah (quantity) yang diinginkan pada masing-masing item, lalu klik tombol Add / Tambahkan ke Keranjang. Ulangi langkah ini untuk menambahkan produk pilihan lainnya.",
    icon: ShoppingBag,
    badge: "Katalog Produk",
  },
  {
    step: "02",
    title: "Atur Ulang Isi Keranjang (Cart)",
    description:
      "Buka halaman Cart (Keranjang Belanja) untuk meninjau daftar belanjaan Anda. Di halaman ini, Anda bebas menambah jumlah item, mengurangi kuantitas, atau menghapus produk yang tidak jadi dipesan.",
    icon: ShoppingCart,
    badge: "Halaman Cart",
  },
  {
    step: "03",
    title: "Centang Item yang Akan Dibayar & Checkout",
    description:
      "Beri tanda centang pada item yang ingin Anda bayar sekarang, atau biarkan tidak tercentang untuk item yang ingin ditunda (pending) pembayarannya. Setelah sesuai, klik tombol Checkout.",
    icon: CheckSquare,
    badge: "Seleksi Item",
  },
  {
    step: "04",
    title: "Lengkapi Data Pengiriman & Proses Checkout",
    description:
      "Pada halaman Checkout, isi data profil, nomor kontak, dan Alamat Utama. Jika tujuan kirim berbeda, isi juga Opsi Alamat Kedua. Periksa kembali kurir pengiriman dan metode pembayaran, lalu klik tombol Proses Checkout & Transfer hingga Invoice tagihan tercetak.",
    icon: CreditCard,
    badge: "Halaman Checkout",
  },
  {
    step: "05",
    title: "Unduh Invoice & Konfirmasi via WhatsApp",
    description:
      "Download (unduh) dokumen Invoice tagihan Anda, lalu kirimkan file invoice tersebut beserta bukti transfer/pelunasan ke nomor WhatsApp Layanan Pesanan agar pesanan Anda segera diproses dan di-packing.",
    icon: FileDown,
    badge: "Konfirmasi & Packing",
  },
];

export default function HowToOrderPage() {
  // Ganti dengan nomor WhatsApp admin/layanan pesanan Anda (format 628...)
  const whatsappNumber = "6281268052229";
  const whatsappMessage = encodeURIComponent(
    "Halo Admin Layanan Pesanan, saya ingin mengirimkan file Invoice beserta bukti pelunasan pesanan saya."
  );

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-stone-100 via-stone-50 to-white pt-24 pb-20 px-4 sm:px-6 font-sans antialiased text-slate-800 selection:bg-lime-900 selection:text-white">
      {/* Efek Dekorasi Ambient Glow di Latar Belakang */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[42rem] rounded-full bg-gradient-to-tr from-lime-300/25 via-emerald-200/20 to-amber-200/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl">
        {/* Hero / Header Section dengan efek Glassmorphism */}
        <div className="relative overflow-hidden rounded-3xl border border-stone-200/80 bg-white/85 backdrop-blur-md p-7 sm:p-11 shadow-lg shadow-stone-200/40 text-center transition-all duration-300 hover:shadow-xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-lime-900/15 bg-lime-900/10 px-4 py-1.5 text-xs font-bold tracking-wider text-lime-900 uppercase shadow-2xs">
            <Info className="size-3.5" />
            <span>Panduan Belanja</span>
          </div>

          <h1 className="mt-4 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Cara Pemesanan &amp; Petunjuk Pembelian
          </h1>

          <p className="mt-3 mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
            Ikuti 5 langkah mudah berikut untuk melakukan pemesanan produk hingga
            konfirmasi pembayaran agar pesanan Anda segera kami kemas dan kirim.
          </p>
        </div>

        {/* Timeline / Daftar Langkah Pemesanan */}
        <div className="mt-8 space-y-4">
          {ORDER_STEPS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.step}
                className="group relative flex flex-col sm:flex-row items-start gap-5 rounded-2xl border border-stone-200 bg-white p-6 sm:p-7 shadow-2xs transition-all duration-200 hover:border-lime-900/40 hover:shadow-md"
              >
                {/* Nomor Langkah & Ikon */}
                <div className="flex items-center gap-3 sm:flex-col sm:items-center shrink-0">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-lime-900 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                    <IconComponent className="size-5" />
                  </div>
                  <span className="font-mono text-xs font-extrabold tracking-wider text-lime-900 bg-lime-900/10 px-2.5 py-0.5 rounded-full">
                    LANGKAH {item.step}
                  </span>
                </div>

                {/* Konten Penjelasan */}
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      {item.title}
                    </h2>
                    <span className="text-[11px] font-semibold text-slate-500 bg-stone-100 px-2.5 py-1 rounded-lg">
                      {item.badge}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Kotak Catatan Penting & Call To Action */}
        <div className="mt-8 rounded-3xl border border-lime-900/20 bg-lime-950 p-6 sm:p-8 text-white shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-lime-300 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="size-4" />
                Catatan Konfirmasi Pesanan
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                Sudah Selesai Checkout &amp; Unduh Invoice?
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Pastikan Anda melampirkan <strong className="text-white">file Invoice</strong> dan{" "}
                <strong className="text-white">bukti pelunasan</strong> saat menghubungi
                WhatsApp Layanan Pesanan agar tim kami dapat langsung memproses packing.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-3 shrink-0">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-3 text-sm font-bold text-slate-950 transition-colors shadow-sm"
              >
                <MessageCircle className="size-4" />
                Kirim Invoice ke WA
              </a>

              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                <span>Mulai Belanja</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
