"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ChevronDown,
  HelpCircle,
  ShoppingBag,
  Truck,
  CreditCard,
  RotateCcw,
  Store,
  MessageCircle,
  X,
  Send,
} from "lucide-react";

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const FAQ_CATEGORIES = [
  { id: "semua", label: "Semua Topik", icon: HelpCircle },
  { id: "pemesanan", label: "Pemesanan & Akun", icon: ShoppingBag },
  { id: "pembayaran", label: "Pembayaran & Invoice", icon: CreditCard },
  { id: "pengiriman", label: "Pengiriman & Kurir", icon: Truck },
  { id: "pengembalian", label: "Pengembalian & Garansi", icon: RotateCcw },
  { id: "mitra", label: "Mitra & Penjual", icon: Store },
];

const WHATSAPP_TOPICS = [
  "Tanya Status Pesanan / Invoice",
  "Konfirmasi Pembayaran",
  "Cek Ongkir & Kurir Lokal Bone",
  "Pengajuan Retur / Kendala Produk",
  "Daftar Mitra Penjual UMKM",
];

const ADMIN_WHATSAPP_NUMBER = "6285211190139"; // Ganti dengan nomor WhatsApp admin PasarBone

const FAQ_DATA: FAQItem[] = [
  // 1. Pemesanan & Akun
  {
    id: "ord-1",
    category: "pemesanan",
    question: "Bagaimana cara memesan produk di PasarBone?",
    answer:
      "Pilih produk yang Anda inginkan di halaman katalog atau kategori, tentukan jumlah (quantity) dan varian jika tersedia, lalu klik 'Tambah ke Keranjang'. Buka halaman Keranjang, centang produk yang ingin dibayar, isi alamat lengkap pengiriman, dan klik 'Buat Pesanan'.",
  },
  {
    id: "ord-2",
    category: "pemesanan",
    question: "Apakah saya harus membuat akun untuk berbelanja?",
    answer:
      "Anda dapat menelusuri katalog dan menambahkan barang ke keranjang tanpa login. Namun, untuk menyimpan riwayat transaksi, mencetak invoice digital kapan saja, dan melacak pengiriman secara otomatis, kami menyarankan Anda mendaftar akun pelanggan terlebih dahulu.",
  },
  {
    id: "ord-3",
    category: "pemesanan",
    question: "Bisakah saya mengubah atau membatalkan pesanan setelah checkout?",
    answer:
      "Perubahan jumlah barang atau pembatalan pesanan hanya dapat dilakukan sebelum status pesanan berubah menjadi 'Diproses Penjual'. Segera hubungi admin kami melalui WhatsApp dengan menyertakan nomor invoice Anda.",
  },
  {
    id: "ord-4",
    category: "pemesanan",
    question: "Bagaimana jika stok produk yang saya pesan tiba-tiba habis?",
    answer:
      "Jika terjadi selisih stok fisik di toko mitra, tim kami akan segera menghubungi Anda untuk menawarkan opsi penggantian produk serupa dengan nilai setara atau pengembalian dana (refund) penuh 100% untuk item tersebut.",
  },

  // 2. Pembayaran & Invoice
  {
    id: "pay-1",
    category: "pembayaran",
    question: "Metode pembayaran apa saja yang didukung?",
    answer:
      "PasarBone mendukung pembayaran melalui Transfer Bank (BRI, BNI, Mandiri, BCA, Bank Sulselbar), QRIS (mendukung DANA, OVO, GoPay, ShopeePay, dan Mobile Banking), serta Bayar di Tempat (COD) untuk wilayah jangkauan kurir lokal tertentu.",
  },
  {
    id: "pay-2",
    category: "pembayaran",
    question: "Berapa lama batas waktu pembayaran setelah checkout?",
    answer:
      "Batas waktu pembayaran adalah 1 x 24 jam setelah invoice diterbitkan. Jika melewati batas waktu tersebut tanpa konfirmasi pembayaran, sistem akan membatalkan invoice secara otomatis.",
  },
  {
    id: "pay-3",
    category: "pembayaran",
    question: "Bagaimana cara mencetak atau menyimpan bukti Invoice?",
    answer:
      "Setelah checkout berhasil, Anda akan diarahkan ke halaman Invoice Digital. Klik tombol 'Cetak A4 / Save PDF' di bagian kanan atas untuk mencetak langsung atau menyimpannya sebagai dokumen PDF. Setiap invoice dilengkapi QR Code verifikasi transaksi.",
  },
  {
    id: "pay-4",
    category: "pembayaran",
    question: "Apakah harga produk sudah termasuk pajak dan biaya layanan?",
    answer:
      "Rincian subtotal produk, diskon, biaya layanan aplikasi, PPN 11%, dan ongkos kirim ditampilkan secara transparan di ringkasan checkout maupun pada dokumen invoice sebelum Anda melakukan pembayaran.",
  },

  // 3. Pengiriman & Kurir
  {
    id: "ship-1",
    category: "pengiriman",
    question: "Wilayah mana saja yang dijangkau pengiriman PasarBone?",
    answer:
      "Kami melayani pengiriman instan dan sameday ke seluruh kecamatan di Kabupaten Bone (termasuk Watampone, Tanete Riattang, Sibulue, Barebbo, Palakka, dan sekitarnya), serta pengiriman reguler antar-kabupaten di Sulawesi Selatan hingga seluruh Indonesia.",
  },
  {
    id: "ship-2",
    category: "pengiriman",
    question: "Berapa lama estimasi waktu pengiriman pesanan?",
    answer:
      "Untuk pengiriman dalam kota Watampone dan kecamatan terdekat, pesanan yang masuk sebelum pukul 16.00 WITA dikirim di hari yang sama (estimasi 1–3 jam). Pengiriman luar kota menyesuaikan estimasi ekspedisi mitra (1–4 hari kerja).",
  },
  {
    id: "ship-3",
    category: "pengiriman",
    question: "Bagaimana cara menghitung ongkos kirim?",
    answer:
      "Ongkos kirim dihitung otomatis berdasarkan jarak lokasi pengiriman dari titik penjual/gudang dan berat total paket. Anda dapat memilih layanan kurir lokal maupun ekspedisi reguler saat berada di halaman checkout.",
  },
  {
    id: "ship-4",
    category: "pengiriman",
    question: "Apakah produk segar dan sembako aman selama perjalanan?",
    answer:
      "Ya. Produk bahan pangan segar, minyak kelapa asli, dan kebutuhan rumah tangga dikemas menggunakan standar pengemasan aman (bubble wrap, segel botol, dan kardus pelindung) serta diprioritaskan menggunakan kurir instan lokal.",
  },

  // 4. Pengembalian & Garansi
  {
    id: "ret-1",
    category: "pengembalian",
    question: "Apa syarat mengajukan pengembalian barang (retur)?",
    answer:
      "Pengajuan retur berlaku maksimal 1 x 24 jam setelah paket diterima apabila produk rusak/bocor saat pengiriman, kedaluwarsa, atau tidak sesuai dengan pesanan di invoice. Wajib melampirkan foto dan video unboxing tanpa jeda.",
  },
  {
    id: "ret-2",
    category: "pengembalian",
    question: "Berapa lama proses pengembalian dana (refund)?",
    answer:
      "Setelah laporan dan bukti retur diverifikasi oleh tim kami, pengembalian dana diproses dalam 1–2 hari kerja ke rekening bank atau e-wallet yang Anda daftarkan.",
  },

  // 5. Mitra & Penjual
  {
    id: "sel-1",
    category: "mitra",
    question: "Bagaimana cara mendaftarkan usaha atau produk UMKM lokal ke PasarBone?",
    answer:
      "Kami sangat terbuka untuk pelaku UMKM, petani, nelayan, dan pemilik toko di Kabupaten Bone. Hubungi tim kemitraan kami melalui tombol WhatsApp di bawah halaman ini dengan menyiapkan nama usaha, alamat toko, dan daftar foto produk.",
  },
  {
    id: "sel-2",
    category: "mitra",
    question: "Apakah ada biaya pendaftaran untuk menjadi mitra penjual?",
    answer:
      "Pendaftaran akun mitra penjual lokal di PasarBone 100% gratis tanpa biaya bulanan. Tim kami juga membantu proses foto produk dan pengaturan katalog awal.",
  },
];

export default function FAQsPage() {
  const [activeCategory, setActiveCategory] = useState<string>("semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openIds, setOpenIds] = useState<string[]>(["ord-1"]);

  // Interactive WhatsApp state
  const [waTopic, setWaTopic] = useState<string>(WHATSAPP_TOPICS[0]);
  const [waMessage, setWaMessage] = useState<string>("");
  const [waOpen, setWaOpen] = useState(false);

const WHATSAPP_NUMBER = "6285211190139"; // Ganti dengan nomor WA Admin PasarBone
const QUICK_TOPICS = [
  "Halo Admin PasarBone, saya butuh bantuan terkait pesanan.",
  "Saya ingin konfirmasi pembayaran & cek status invoice.",
  "Saya tertarik mendaftar sebagai Mitra Penjual UMKM Bone.",
];

const buildWaLink = (text: string) =>
  `https://wa.me{WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { semua: FAQ_DATA.length };
    FAQ_DATA.forEach((item) => {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    });
    return counts;
  }, []);

  const filteredFaqs = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return FAQ_DATA.filter((item) => {
      const matchCategory =
        activeCategory === "semua" || item.category === activeCategory;
      const matchQuery =
        !query ||
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query);
      return matchCategory && matchQuery;
    });
  }, [activeCategory, searchQuery]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExpandAll = () => {
    if (openIds.length === filteredFaqs.length) {
      setOpenIds([]);
    } else {
      setOpenIds(filteredFaqs.map((f) => f.id));
    }
  };

  const handleSendWhatsApp = () => {
    const detail = waMessage.trim()
      ? `\nDetail: ${waMessage.trim()}`
      : searchQuery.trim()
        ? `\nPertanyaan terkait: "${searchQuery.trim()}"`
        : "";
    const text = `Halo Admin PasarBone,\nSaya butuh bantuan mengenai *${waTopic}*.${detail}`;
    const url = `https://wa.me{ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const allExpanded =
    filteredFaqs.length > 0 && openIds.length === filteredFaqs.length;

  return (
    <main className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <ol className="flex items-center space-x-2">
            <li>
              <Link href="/" className="hover:text-emerald-600 transition">
                Beranda
              </Link>
            </li>
            <li>/</li>
            <li className="font-semibold text-slate-800">
              Pusat Bantuan &amp; FAQ
            </li>
          </ol>
        </nav>

        {/* Hero / Header Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 p-8 sm:p-12 text-white shadow-lg mb-8">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-50 backdrop-blur-sm mb-4">
              <HelpCircle className="w-3.5 h-3.5" />
              Pusat Bantuan PasarBone
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
              Ada yang Bisa Kami Bantu?
            </h1>
            <p className="text-emerald-50/90 text-sm sm:text-base leading-relaxed mb-6">
              Temukan jawaban cepat seputar cara pemesanan, metode pembayaran,
              invoice digital, hingga pengiriman produk lokal dari Bone &amp;
              untuk Bone.
            </p>

            {/* Search Bar */}
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari pertanyaan (misal: invoice, ongkir, COD, retur...)"
              />
            </div>
          </div>
        </section>
      </div>
      {/* Floating WhatsApp Widget */}
<div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
  {/* Quick Chat Popover Card */}
  {waOpen && (
    <div className="w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-200">
      {/* Card Header */}
      <div className="flex items-center justify-between bg-emerald-600 px-4 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-9 items-center justify-center rounded-full bg-white/20">
            <MessageCircle className="size-5" />
            <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-emerald-600 bg-lime-300" />
          </span>
          <div>
            <p className="text-sm font-bold leading-tight">Admin PasarBone</p>
            <p className="text-[11px] text-emerald-100">
              Online • Balas cepat (08.00–21.00 WITA)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setWaOpen(false)}
          aria-label="Tutup chat WhatsApp"
          className="rounded-lg p-1 text-emerald-100 transition hover:bg-white/15 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Quick Prompt Options */}
      <div className="space-y-2 bg-slate-50 p-3.5">
        <p className="text-xs font-medium text-slate-600">
          Halo! Pilih topik bantuan untuk langsung terhubung ke WhatsApp:
        </p>

        <div className="space-y-1.5">
          {QUICK_TOPICS.map((topic, index) => (
            <a
              key={index}
              href={buildWaLink(topic)}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50/60 hover:text-emerald-800"
            >
              {topic}
            </a>
          ))}
        </div>

        <a
          href={buildWaLink("Halo Admin PasarBone, saya ingin bertanya.")}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
        >
          <MessageCircle className="size-4" />
          Mulai Chat Langsung
        </a>
      </div>
    </div>
  )}

  {/* Floating Trigger Button */}
  <button
    type="button"
    onClick={() => setWaOpen((prev) => !prev)}
    aria-label="Chat WhatsApp PasarBone"
    className="group inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:scale-105 hover:bg-emerald-700 active:scale-95"
  >
    <span className="relative flex size-6 items-center justify-center">
      {waOpen ? (
        <X className="size-5" />
      ) : (
        <>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40 opacity-75" />
          <MessageCircle className="relative size-5" />
        </>
      )}
    </span>
    <span className="hidden sm:inline">Chat WhatsApp</span>
  </button>
</div>

    </main>
  )
}
