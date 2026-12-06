"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/lib/hooks"; // Sesuaikan dengan path hooks Redux Anda
import { formatRibuan } from "@/actions/generalFunctions";
import YourOrderInfo from "./your-order-info";
import PaymentMethodSelector from "./payment-methods";

import {
  ArrowLeft,
  Check,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";

interface AddressForm {
  fullName: string;
  phone: string;
  email: string;
  streetAddress: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string;
}

const initialPrimaryAddress: AddressForm = {
  fullName: "",
  phone: "",
  email: "",
  streetAddress: "",
  city: "",
  province: "",
  postalCode: "",
  notes: "",
};

const initialSecondaryAddress: AddressForm = {
  fullName: "",
  phone: "",
  email: "",
  streetAddress: "",
  city: "",
  province: "",
  postalCode: "",
  notes: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  // Ambil item keranjang dari Redux
  const cartItems = useAppSelector((state) => state.cart.items) ?? [];

  // State hydration-safe
  const [mounted, setMounted] = useState(false);

  // State Alamat Pertama (Wajib / Data Pribadi)
  const [primaryAddress, setPrimaryAddress] = useState<AddressForm>(
    initialPrimaryAddress
  );

  // State Alamat Kedua (Opsional)
  const [useSecondaryAddress, setUseSecondaryAddress] = useState<boolean>(false);
  const [secondaryAddress, setSecondaryAddress] = useState<AddressForm>(
    initialSecondaryAddress
  );

  // State Pengiriman & Pembayaran
  const [shippingMethod, setShippingMethod] = useState<"reguler" | "express">(
    "reguler"
  );
  const [paymentMethod, setPaymentMethod] = useState("ovo");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Kalkulasi Harga
  const subtotal = cartItems.reduce((sum, item) => {
    const price = Number(item.hargaItem) || 0;
    const discount = Number(item.hargaDiskon) || 0;
    const finalPrice =
      discount > 0 && discount < price ? price - discount : price;
    return sum + finalPrice * (Number(item.quantity) || 1);
  }, 0);

  const shippingCost =
    cartItems.length === 0 ? 0 : shippingMethod === "express" ? 25000 : 12000;
  const grandTotal = subtotal + shippingCost;

  const handlePrimaryChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setPrimaryAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSecondaryChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setSecondaryAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setIsSubmitting(true);

    // Tentukan alamat aktif yang digunakan untuk pengiriman
    const activeShippingAddress = useSecondaryAddress
      ? secondaryAddress
      : primaryAddress;

    const orderPayload = {
      personalInfo: primaryAddress,
      shippingAddress: activeShippingAddress,
      isUsingSecondaryAddress: useSecondaryAddress,
      shippingMethod,
      paymentMethod,
      items: cartItems,
      subtotal,
      shippingCost,
      grandTotal,
    };

    console.log("Order Payload siap dikirim ke API:", orderPayload);

    setTimeout(() => {
      setIsSubmitting(false);
      setOrderSuccess(true);
      // Opsional: dispatch(clearCart()) setelah berhasil checkout
    }, 1000);
  };

  // Mencegah hydration mismatch sebelum client siap
  if (!mounted) {
    return (
      <div className="mt-20 min-h-screen bg-zinc-50 px-4 py-12 text-center text-sm text-zinc-500">
        Memuat halaman checkout...
      </div>
    );
  }

  // Tampilan Sukses setelah Checkout
  if (orderSuccess) {
    return (
      <div className="mt-20 flex min-h-[75vh] items-center justify-center bg-zinc-50 px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-black text-white">
            <Check className="size-7 stroke-[2.5]" />
          </div>
          <h2 className="text-2xl font-bold text-black">Pesanan Berhasil!</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            Terima kasih,{" "}
            <span className="font-semibold text-black">
              {primaryAddress.fullName || "Pelanggan"}
            </span>
            . Pesanan Anda sedang diproses dan akan dikirim ke{" "}
            <span className="font-semibold text-black">
              {useSecondaryAddress
                ? secondaryAddress.streetAddress
                : primaryAddress.streetAddress}
            </span>
            .
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/products"
              className="inline-flex w-full items-center justify-center rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              Lanjut Belanja
            </Link>
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:border-black"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  function handleProcessCheckout(
    event: React.MouseEvent<HTMLButtonElement>
  ): void {
    event.preventDefault();

    if (isSubmitting || cartItems.length === 0) return;

    const requiredPrimaryFields = [
      primaryAddress.fullName,
      primaryAddress.phone,
      primaryAddress.email,
      primaryAddress.streetAddress,
      primaryAddress.city,
      primaryAddress.province,
      primaryAddress.postalCode,
    ];
    const requiredSecondaryFields = useSecondaryAddress
      ? [
          secondaryAddress.fullName,
          secondaryAddress.phone,
          secondaryAddress.streetAddress,
          secondaryAddress.city,
          secondaryAddress.province,
          secondaryAddress.postalCode,
        ]
      : [];

    if (
      [...requiredPrimaryFields, ...requiredSecondaryFields].some(
        (value) => !value.trim()
      )
    ) {
      window.alert("Mohon lengkapi semua informasi wajib sebelum checkout.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(primaryAddress.email)) {
      window.alert("Mohon masukkan alamat email yang valid.");
      return;
    }

    handleSubmitOrder(event as unknown as React.FormEvent);
    // delete list item cart after checkout
    // remove / upadte cartSlice
  }

  return (
    <div className="mt-18 min-h-screen bg-zinc-50 py-10 font-sans text-black">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header Navigasi */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/cart"
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 transition-colors hover:text-black"
            >
              <ArrowLeft className="size-3.5" />
              Kembali ke Keranjang
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
              Checkout Pesanan
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700">
            <ShieldCheck className="size-4 text-black" />
            Transaksi Aman &amp; Terenkripsi
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center">
            <ShoppingBag className="mx-auto mb-3 size-10 text-zinc-400" />
            <h2 className="text-lg font-bold text-black">
              Keranjang Belanja Kosong
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Silakan pilih produk terlebih dahulu sebelum melakukan checkout.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-black px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
            >
              Lihat Produk
            </Link>
          </div>
        ) : (
          <div className="w-full max-w-6xl mx-auto px-4 py-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Customer & Shipping Form (7/12 width on desktop) */}
            <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-sm">              
                <form
                  onSubmit={handleSubmitOrder}
                  className="flex flex-col gap-6"
                >
                  {/* KOLOM KIRI: Formulir Alamat & Metode (7 kolom) */}
                  <div className="space-y-6 lg:col-span-7">
                    {/* 1. ALAMAT PERTAMA: Detail Pribadi & Alamat Utama (Wajib) */}
                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                      <div className="mb-5 flex items-center justify-between border-b border-zinc-100 pb-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex size-8 items-center justify-center rounded-lg bg-black text-white">
                            <User className="size-4" />
                          </div>
                          <div>
                            <h2 className="text-base font-bold text-black">
                              1. Detail Pribadi &amp; Alamat Utama
                            </h2>
                            <p className="text-xs text-zinc-500">
                              Wajib diisi sebagai data pemesan dan alamat utama
                            </p>
                          </div>
                        </div>
                        <span className="rounded-md bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-black">
                          Wajib
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                            Nama Lengkap *
                          </label>
                          <input
                            type="text"
                            name="fullName"
                            required
                            value={primaryAddress.fullName}
                            onChange={handlePrimaryChange}
                            placeholder="Contoh: Ahmad Fauzi"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                        </div>

                                          <div>
                          <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                            Nomor WhatsApp / Telepon *
                          </label>
                          <input
                            type="tel"
                            name="phone"
                            required
                            value={primaryAddress.phone}
                            onChange={handlePrimaryChange}
                            placeholder="Contoh: 081234567890"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                            Email *
                          </label>
                          <input
                            type="email"
                            name="email"
                            required
                            value={primaryAddress.email}
                            onChange={handlePrimaryChange}
                            placeholder="Contoh: ahmad@email.com"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                            Alamat Lengkap (Jalan, RT/RW, Kelurahan, Kecamatan) *
                          </label>
                          <textarea
                            name="streetAddress"
                            rows={2}
                            required
                            value={primaryAddress.streetAddress}
                            onChange={handlePrimaryChange}
                            placeholder="Contoh: Jl. Merdeka No. 12, Kel. Biru, Kec. Tanete Riattang"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                            Kabupaten / Kota *
                          </label>
                          <input
                            type="text"
                            name="city"
                            required
                            value={primaryAddress.city}
                            onChange={handlePrimaryChange}
                            placeholder="Contoh: Kabupaten Bone"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                            Provinsi *
                          </label>
                          <input
                            type="text"
                            name="province"
                            required
                            value={primaryAddress.province}
                            onChange={handlePrimaryChange}
                            placeholder="Contoh: Sulawesi Selatan"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                            Kode Pos *
                          </label>
                          <input
                            type="text"
                            name="postalCode"
                            required
                            value={primaryAddress.postalCode}
                            onChange={handlePrimaryChange}
                            placeholder="Contoh: 92711"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                            Catatan Kurir (Opsional)
                          </label>
                          <input
                            type="text"
                            name="notes"
                            value={primaryAddress.notes}
                            onChange={handlePrimaryChange}
                            placeholder="Contoh: Rumah pagar hitam"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                        </div>
                      </div>
                    </section>

                    {/* 2. ALAMAT KEDUA: Alamat Pengiriman Alternatif (Opsional) */}
                    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-2.5">
                          <div className="flex size-8 items-center justify-center rounded-lg border border-zinc-300 bg-zinc-50 text-black">
                            <MapPin className="size-4" />
                          </div>
                          <div>
                            <h2 className="text-base font-bold text-black">
                              2. Alamat Kedua / Pengiriman Alternatif
                            </h2>
                            <p className="text-xs text-zinc-500">
                              Opsional — aktifkan jika dikirim ke kantor, keluarga,
                              atau alamat lain
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setUseSecondaryAddress((prev) => !prev)}
                          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                            useSecondaryAddress
                              ? "border-black bg-black text-white"
                              : "border-zinc-300 bg-white text-black hover:border-black"
                          }`}
                        >
                          {useSecondaryAddress ? (
                            <>
                              <Check className="size-3.5" />
                              Alamat Kedua Aktif
                            </>
                          ) : (
                            <>
                              <Plus className="size-3.5" />
                              Gunakan Alamat Kedua
                            </>
                          )}
                        </button>
                      </div>

                      {useSecondaryAddress && (
                        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-zinc-100 pt-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                              Nama Penerima (Alamat Kedua) *
                            </label>
                            <input
                              type="text"
                              name="fullName"
                              required={useSecondaryAddress}
                              value={secondaryAddress.fullName}
                              onChange={handleSecondaryChange}
                              placeholder="Nama penerima di alamat kedua"
                              className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                              Nomor Telepon Penerima *
                            </label>
                            <input
                              type="tel"
                              name="phone"
                              required={useSecondaryAddress}
                              value={secondaryAddress.phone}
                              onChange={handleSecondaryChange}
                              placeholder="08xxxxxxxxxx"
                              className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                              Alamat Lengkap Kedua *
                            </label>
                            <textarea
                              name="streetAddress"
                              rows={2}
                              required={useSecondaryAddress}
                              value={secondaryAddress.streetAddress}
                              onChange={handleSecondaryChange}
                              placeholder="Jalan, nomor gedung/rumah, kelurahan, kecamatan"
                              className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                              Kabupaten / Kota *
                            </label>
                            <input
                              type="text"
                              name="city"
                              required={useSecondaryAddress}
                              value={secondaryAddress.city}
                              onChange={handleSecondaryChange}
                              placeholder="Contoh: Makassar"
                              className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                              Provinsi *
                            </label>
                            <input
                              type="text"   
                            name="province" 
                            required={useSecondaryAddress}
                            value={secondaryAddress.province}
                            onChange={handleSecondaryChange}
                            placeholder="Contoh: Sulawesi Selatan"
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                              Kode Pos *
                            </label>
                            <input
                              type="text"
                              name="postalCode"
                              required={useSecondaryAddress}
                              value={secondaryAddress.postalCode}
                              onChange={handleSecondaryChange}
                              placeholder="Contoh: 90222"
                              className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                              Catatan Kurir (Opsional)
                            </label>
                            <input
                              type="text"
                              name="notes"
                              value={secondaryAddress.notes}
                              onChange={handleSecondaryChange}
                              placeholder="Contoh: Rumah warna biru"
                              className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                            />
                          </div>
                        </div>
                      )}
                    </section>
                    </div>
                    </form>
              </div>
               {/* Right Column: Sticky Order Summary (5/12 width on desktop) */}
              <aside className="lg:col-span-5 lg:sticky lg:top-6">
                <YourOrderInfo />
              </aside>
              
              </div>
            </div>
        )}
        <div className="w-full space-y-4 pt-2">
          {/* Payment Selector (Compact & Full-Width) */}
          <PaymentMethodSelector
            selectedPayment={paymentMethod}
            onPaymentChange={(e) => setPaymentMethod(e.target.value)}
          />

          {/* Checkout & Transfer Action Area */}
          <div className="max-w-lg mx-auto space-y-2.5">
            <button
              type="submit"
              form="checkout-form"
              disabled={cartItems.length === 0 || !paymentMethod || isSubmitting}
              onClick={handleProcessCheckout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-lime-900 hover:bg-lime-800 active:scale-[0.99] disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed px-5 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="w-5 h-5 animate-spin text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  <span>Memproses Pesanan...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
                    />
                  </svg>
                  <span>
                    {!paymentMethod
                      ? "Pilih Metode Pembayaran Dahulu"
                      : "Proses Checkout & Transfer"}
                  </span>
                </>
              )}
            </button>

            {/* Transfer Policy Notice (1x6 Hours) */}
            <p className="text-[11px] sm:text-xs text-center text-slate-500 leading-relaxed">
              Batas waktu konfirmasi bukti transfer adalah{" "}
              <span className="font-semibold text-amber-800">1x6 jam</span> setelah
              checkout dilakukan.
            </p>
          </div>
        </div>

      </div>

    </div>
    
  );
}