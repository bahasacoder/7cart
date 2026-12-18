"use client";

import React, { useEffect, useState, useRef, useMemo } from "react";
import Link from "next/link";
import { redirect, useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/lib/hooks";
import { useAmbilListItemCheckout } from "./checkoutFunctions";
import { generateCartId } from "@/lib/functions/generalApp";
import YourOrderInfo from "./your-order-info";
import PaymentMethodSelector from "./payment-methods";
import { removeItemFromCart, removeCheckedItemsFromCart } from "@/lib/features/cart/cartSlice";
import { clearCheckout } from "@/lib/features/checkout/checkoutSlice";
import { addInvoice } from "@/lib/features/invoice/invoiceSlice";
import { OrderSuccessDialog } from "./OrderSuccessDialog";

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
  idCustomer: string;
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
  idCustomer: "",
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
  idCustomer: "",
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
  // 1. ALL Hooks must be declared at the very top (no early returns allowed above this!)
   const router = useRouter();
  const dispatch = useAppDispatch();

  // 1. All useState & useRef hooks
  const [isMounted, setIsMounted] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [sellerId, setSellerId] = useState("SELLER-01234-56789");
  const [primaryAddress, setPrimaryAddress] = useState<AddressForm>(
    initialPrimaryAddress
  );
  const [secondaryAddress, setSecondaryAddress] = useState<AddressForm>(
    initialSecondaryAddress
  );
  const [useSecondaryAddress, setUseSecondaryAddress] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("ovo");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [orderSuccess, setOrderSuccess] = useState<boolean>(false);
  const [addInvoiceStatus, setAddInvoiceStatus] = useState<string>("idle");
  const [lastInvoiceNumber, setLastInvoiceNumber] = useState<string>("");
  const [submittedGrandTotal, setSubmittedGrandTotal] = useState<number>(0);

  const lockedCheckoutIdsRef = useRef<string[]>([]);

  // 2. Ambil state Cart, Checkout & Customer dari Redux
  const cartItems = useAppSelector((state) => state.cart.items) ?? [];
  const checkoutState = useAppSelector((state) => state.checkout);
  const { id: reduxCustomerId, currentCustomer } = useAppSelector(
    (state) => state.customer
  );
  const activeCheckoutId =
    typeof checkoutState === "object" &&
    checkoutState !== null &&
    "idCheckout" in checkoutState
      ? checkoutState.idCheckout
      : undefined;

  // 3. Ambil daftar item yang dicentang untuk checkout dari custom hook (1x saja)
  const itemCheckoutData = useAmbilListItemCheckout(activeCheckoutId);
  const { biayaPengiriman } = itemCheckoutData;
  const checkedCheckoutItems = itemCheckoutData.getListItemCheckout;

  // 4. Ekstrak array idList KHUSUS dari item yang di-checkout
  const listIdCheckout = useMemo(
    () =>
      checkedCheckoutItems
        .map((item) => item.idList)
        .filter((id): id is string | number => id !== undefined && id !== null)
        .map((id) => String(id)),
    [checkedCheckoutItems]
  );
  const idCheckout = checkoutState?.idCheckout;

  // 5. Client-only initialization (Hydration-safe)
  useEffect(() => {
    const newCustomerId = generateCartId("CUST-");
    setCustomerId(newCustomerId);
    setPrimaryAddress((prev) => ({
      ...prev,
      idCustomer: prev.idCustomer || newCustomerId,
    }));
    setIsMounted(true);
  }, []);

  // 6. Sync Redux customer data into primaryAddress when logged in/registered
  useEffect(() => {
    if (!currentCustomer) return;

    const combinedName = [currentCustomer.firstName, currentCustomer.lastName]
      .filter(Boolean)
      .join(" ")
      .trim();

    const resolvedFullName =
      combinedName ||
      currentCustomer.uniqueName ||
      (typeof currentCustomer.name === "string" ? currentCustomer.name : "");

    const resolvedId =
      reduxCustomerId ||
      currentCustomer.idCustomer ||
      currentCustomer.id ||
      "";

    if (resolvedId) {
      setCustomerId(resolvedId);
    }

    setPrimaryAddress((prev) => ({
      ...prev,
      idCustomer: resolvedId || prev.idCustomer,
      fullName: prev.fullName || resolvedFullName,
      phone: prev.phone || currentCustomer.phone || "",
      email: prev.email || currentCustomer.email || "",
    }));
  }, [currentCustomer, reduxCustomerId]);

  // 7. ONLY place early return AFTER every single Hook in the component has been called!
  if (!isMounted) {
    return null;
  }

  // 8. Event handlers & non-hook logic below early return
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

  // 4. Validasi Form terpusat
  const validateCheckoutForm = (): boolean => {
    if (checkedCheckoutItems.length === 0 || listIdCheckout.length === 0) {
      window.alert("Tidak ada item checkout yang dipilih.");
      return false;
    }

    const requiredPrimaryFields = [
      primaryAddress.idCustomer,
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
        (value) => !value?.trim()
      )
    ) {
      window.alert("Mohon lengkapi semua informasi wajib sebelum checkout.");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(primaryAddress.email)) {
      window.alert("Mohon masukkan alamat email yang valid.");
      return false;
    }

    if (!paymentMethod) {
      window.alert("Mohon pilih metode pembayaran terlebih dahulu.");
      return false;
    }

    return true;
  };

  // 1. Fungsi pembuat nomor & data Invoice yang mengembalikan invoiceNumber
  const createAndSaveInvoice = (invoiceData: Record<string, unknown>): string => {
    const currentYear = new Date().getFullYear();
    const randomDigits = String(Math.floor(Math.random() * 1_000_000)).padStart(
      6,
      "0"
    );
    const invoiceNumber = `INV-${currentYear}-${randomDigits}`;
    const invoiceDate = new Date();
    const expireDate = new Date(invoiceDate);
    expireDate.setDate(expireDate.getDate() + 1);

    dispatch(
      addInvoice({
        ...invoiceData,
        id: invoiceNumber,
        invoiceNumber,
        idCustomer: primaryAddress.idCustomer,
        idSeller : sellerId,
        invoiceDate: invoiceDate.toISOString(),
        expireDate: expireDate.toISOString(),
        items: checkedCheckoutItems,
        totalAmount: itemCheckoutData.totalPayable,
        status: paymentMethod === "cod" || paymentMethod === "pickup" ? "Menunggu Konfirmasi" : "Menunggu Pembayaran",
        createdAt: new Date().toISOString(),
      })
    );
    console.log("Invoice berhasil dibuat dan disimpan di Redux:", invoiceNumber, invoiceData);
    return invoiceNumber;
  };


  // 5. Eksekusi Submit Order & Hapus HANYA item yang ada di listIdCheckout
  const handleSubmitOrder = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;
    if (!validateCheckoutForm()) return;

    setIsSubmitting(true);

    // Kunci snapshot ID & item checkout saat tombol ditekan
  const frozenIds = [...listIdCheckout];
  const frozenItems = [...checkedCheckoutItems];
  lockedCheckoutIdsRef.current = frozenIds;

    const activeShippingAddress = useSecondaryAddress
      ? secondaryAddress
      : primaryAddress;
  
    // Pastikan biaya kirim 0 jika metode pembayaran adalah "pickup" / ambil di toko
    const finalShippingCost =
      paymentMethod === "pickup" ? 0 : Number(itemCheckoutData.biayaPengiriman ?? 0);
    const finalSubtotal = Number(itemCheckoutData.totalHargaCheckout ?? 0);
    const finalDiscount = Number(itemCheckoutData.totalHargaDiskon ?? 0);
    const finalPajak = Number(itemCheckoutData.totalBiayaPajak ?? 0);
    const finalGrandTotal = Math.max(
      0,
      finalSubtotal - finalDiscount + finalPajak + finalShippingCost
    );
    setSubmittedGrandTotal(finalGrandTotal);

    const orderPayload = {
      idCheckout: activeCheckoutId,
      personalInfo: primaryAddress,
      shippingAddress: activeShippingAddress,
      isUsingSecondaryAddress: useSecondaryAddress,
      paymentMethod,
      items: frozenItems,
      itemIds: frozenIds,
      subtotal: finalSubtotal,
      discount: finalDiscount,
      tax: finalPajak,
      shippingCost: finalShippingCost,
      grandTotal: finalGrandTotal,
    };

    console.log("Order Payload siap dikirim ke API:", orderPayload);

   setTimeout(() => {
    // 1. Simpan Invoice ke Redux & simpan nomor invoice ke state lokal untuk layar sukses
    const generatedInvoiceId = createAndSaveInvoice(orderPayload);
    setLastInvoiceNumber(generatedInvoiceId);
    
    // Hapus HANYA item yang di-checkout dari cartSlice menggunakan frozenIds
      console.log("Menghapus item checkout dari cartSlice:", frozenIds);
      if (frozenIds.length > 0) {
        dispatch(removeCheckedItemsFromCart(frozenIds));
      }

      // 2. Kosongkan checkoutSlice SETELAH item cart dihapus
      dispatch(clearCheckout());
       if (typeof window !== "undefined") {
        localStorage.removeItem("user_shipping_price");
      }

      setIsSubmitting(false);
      setOrderSuccess(true);
    }, 800);

    // router.push("/invoice");
  };
  // Handler klik tombol Proses Checkout (jika tombol berada di luar <form>)
  const handleProcessCheckout = (
    event: React.MouseEvent<HTMLButtonElement>
  ): void => {
    event.preventDefault();
    handleSubmitOrder();
  };
  
  function handleDownloadInvoicePDF(lastInvoiceNumber: string): void {
  if (!lastInvoiceNumber || typeof window === "undefined") return;

  // Use window.location.origin to ensure a valid full URL
  // Add trailing slash if your next.config uses trailingSlash: true
  const url = `${window.location.origin}/invoices/detail?invoiceNumber=${encodeURIComponent(
    lastInvoiceNumber
  )}&autoPrint=true`;

  const invoiceWindow = window.open(url, "_blank");

  if (!invoiceWindow) {
    window.alert("Izinkan pop-up untuk membuka dan mencetak invoice.");
  }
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
              Keranjang Belanja Kosong<br />
              <i className="font-light">Yuk, centang produk yang ingin dibeli sebelum checkout.</i>
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Silakan pilih produk terlebih dahulu sebelum melakukan checkout.
            </p>
            <div className="flex gap-2 justify-center">
              <Link
                href="/cart"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-black px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                Lihat Keranjang
              </Link>
              <Link
                href="/products"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-black px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800"
              >
                Lihat Produk
              </Link>
            </div>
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
                        <div className="hidden sm:block invisible">
                          <input
                            type="text"
                            name="idCustomer"
                            value={customerId || reduxCustomerId}
                            readOnly
                            disabled
                            className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-black outline-hidden transition-colors focus:border-black"
                          />  
                        </div>  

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
                <YourOrderInfo paymentMethod={paymentMethod} />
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
      <OrderSuccessDialog
          open={orderSuccess}
          customerName={primaryAddress.fullName}
          shippingAddress={
            useSecondaryAddress
              ? secondaryAddress.streetAddress
              : primaryAddress.streetAddress
          }
          invoiceNumber={lastInvoiceNumber}
          grandTotal={submittedGrandTotal}
          invoiceUrl={`/invoices/detail?invoiceNumber=${lastInvoiceNumber}`}
          onDownloadInvoice={() => handleDownloadInvoicePDF(lastInvoiceNumber)}
        />
    </div>
    
  );
}
