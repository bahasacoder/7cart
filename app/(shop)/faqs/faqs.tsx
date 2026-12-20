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

const ADMIN_WHATSAPP_NUMBER = "6281234567890"; // Ganti dengan nomor WhatsApp admin PasarBone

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
    </main>
  )
}
