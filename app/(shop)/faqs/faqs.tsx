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

const WHATSAPP_QUICK_TOPICS = [
  "Halo Admin PasarBone, saya butuh bantuan terkait pesanan.",
  "Saya ingin konfirmasi pembayaran & cek status invoice.",
  "Saya tertarik mendaftar sebagai Mitra Penjual UMKM Bone.",
];

// Ganti dengan nomor WhatsApp admin PasarBone (format internasional tanpa +)
const ADMIN_WHATSAPP_NUMBER = "6285211190139";

const buildWaLink = (text: string) =>
  `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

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

  const allExpanded =
    filteredFaqs.length > 0 &&
    filteredFaqs.every((item) => openIds.includes(item.id));

  const handleExpandAll = () => {
    if (allExpanded) {
      const visibleIds = new Set(filteredFaqs.map((item) => item.id));
      setOpenIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      setOpenIds((prev) =>
        Array.from(new Set([...prev, ...filteredFaqs.map((item) => item.id)]))
      );
    }
  };

  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId);
  };

  const handleSendWhatsApp = () => {
    const detail = waMessage.trim()
      ? `\nDetail: ${waMessage.trim()}`
      : searchQuery.trim()
        ? `\nPertanyaan terkait: "${searchQuery.trim()}"`
        : "";
    const text = `Halo Admin PasarBone,\nSaya butuh bantuan mengenai *${waTopic}*.${detail}`;
    window.open(buildWaLink(text), "_blank", "noopener,noreferrer");
  };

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
                aria-label="Cari pertanyaan FAQ"
                className="w-full rounded-xl border border-transparent bg-white py-3.5 pl-12 pr-4 text-sm text-slate-800 placeholder:text-slate-400 shadow-lg outline-none transition focus:border-emerald-300 focus:ring-4 focus:ring-white/25"
              />
            </div>
          </div>
        </section>

        {/* Category Tabs */}
        <section
          aria-label="Kategori FAQ"
          className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
        >
          {FAQ_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                aria-pressed={isActive}
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                  isActive
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-left">
                  {cat.label}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {categoryCounts[cat.id] ?? 0}
                </span>
              </button>
            );
          })}
        </section>

        {/* Result Info + Expand/Collapse All */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-600">
            Menampilkan{" "}
            <span className="font-semibold text-slate-900">
              {filteredFaqs.length}
            </span>{" "}
            pertanyaan
            {searchQuery.trim() && (
              <>
                {" "}
                untuk pencarian{" "}
                <span className="font-semibold text-emerald-700">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              </>
            )}
          </p>
          {filteredFaqs.length > 0 && (
            <button
              type="button"
              onClick={handleExpandAll}
              className="rounded-lg border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-50"
            >
              {allExpanded ? "Tutup Semua" : "Buka Semua"}
            </button>
          )}
        </div>

        {/* FAQ List */}
        {filteredFaqs.length > 0 ? (
          <div className="space-y-3">
            {filteredFaqs.map((item) => {
              const isOpen = openIds.includes(item.id);
              const categoryLabel =
                FAQ_CATEGORIES.find((c) => c.id === item.category)?.label ??
                "Umum";
              return (
                <article
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                    isOpen
                      ? "border-emerald-300 shadow-emerald-100"
                      : "border-slate-200 hover:border-emerald-200"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      id={`faq-button-${item.id}`}
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="min-w-0">
                        <span className="mb-1 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                          {categoryLabel}
                        </span>
                        <span className="block text-sm font-semibold text-slate-900 sm:text-base">
                          {item.question}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 shrink-0 text-emerald-600 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      role="region"
                      aria-labelledby={`faq-button-${item.id}`}
                      className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600"
                    >
                      {item.answer}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <HelpCircle className="mx-auto mb-3 w-10 h-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-800">
              Tidak ada pertanyaan yang cocok
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Coba kata kunci lain atau pilih kategori &ldquo;Semua Topik&rdquo;.
              Masih bingung? Tanyakan langsung ke admin kami.
            </p>
            <a
              href={buildWaLink(
                `Halo Admin PasarBone, saya ingin bertanya${
                  searchQuery.trim()
                    ? ` terkait: "${searchQuery.trim()}"`
                    : " seputar layanan PasarBone."
                }`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <MessageCircle className="w-4 h-4" />
              Tanya Admin via WhatsApp
            </a>
          </div>
        )}
      </div>

      {/* Floating WhatsApp Widget */}
      <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
        {/* Quick Chat Popover Card */}
        {waOpen && (
          <div className="w-80 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-200">
            {/* Card Header */}
            <div className="flex items-center justify-between bg-emerald-600 px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="relative flex w-9 h-9 items-center justify-center rounded-full bg-white/20">
                  <MessageCircle className="w-5 h-5" />
                  <span className="absolute right-0 bottom-0 w-2.5 h-2.5 rounded-full border-2 border-emerald-600 bg-lime-300" />
                </span>
                <div>
                  <p className="text-sm font-bold leading-tight">
                    Admin PasarBone
                  </p>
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
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-3 overflow-y-auto bg-slate-50 p-3.5">
              {/* Quick Prompt Options */}
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-600">
                  Pilih topik cepat untuk langsung terhubung ke WhatsApp:
                </p>
                {WHATSAPP_QUICK_TOPICS.map((topic, index) => (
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

              {/* Custom Message Form */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold text-slate-700">
                  Atau tulis pesan sendiri
                </p>

                <label
                  htmlFor="wa-topic"
                  className="block text-[11px] font-medium text-slate-500"
                >
                  Topik bantuan
                </label>
                <select
                  id="wa-topic"
                  value={waTopic}
                  onChange={(e) => setWaTopic(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                >
                  {WHATSAPP_TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>

                <label
                  htmlFor="wa-message"
                  className="block text-[11px] font-medium text-slate-500"
                >
                  Detail (opsional)
                </label>
                <textarea
                  id="wa-message"
                  rows={2}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="Contoh: No. invoice INV-2026-00123"
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />

                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <Send className="w-4 h-4" />
                  Kirim via WhatsApp
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Floating Trigger Button */}
        <button
          type="button"
          onClick={() => setWaOpen((prev) => !prev)}
          aria-label="Chat WhatsApp PasarBone"
          aria-expanded={waOpen}
          className="group inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition hover:scale-105 hover:bg-emerald-700 active:scale-95"
        >
          <span className="relative flex w-6 h-6 items-center justify-center">
            {waOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/40 opacity-75" />
                <MessageCircle className="relative w-5 h-5" />
              </>
            )}
          </span>
          <span className="hidden sm:inline">Chat WhatsApp</span>
        </button>
      </div>
    </main>
  );
}
