"use client"
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { addItemToCheckout, clearCheckout } from '@/lib/features/checkout/checkoutSlice'; // Sesuaikan dengan jalur file Anda
import { RootState } from "@/lib/store";
import { useRouter } from 'next/navigation';

export interface CheckoutItem {
  idList?: string | number;
  idCheckout?: string | number;
  productName?: string;
    productImage?: string;
    hargaItem?: string | number;
    hargaDiskon?: string | number;    
    totalHargaItem?: string | number; // hargaItem*Quantity
    totalHargaList?: string | number;
  diskonHarga?: number;
  totalHargaJadi?: number;
  quantity?: number;
  [key: string]: unknown;
}

type CheckoutList = CheckoutItem[];

interface FormProps {
  setBiayaPengiriman: React.Dispatch<React.SetStateAction<number>>;
}
interface YourOrderInfoProps {
  onSelectionChange?: (selectedIds: Array<string | number>) => void;
}

export default function YourOrderInfo({ onSelectionChange }: YourOrderInfoProps) {

    const dispatch = useDispatch();
    const router = useRouter();

    const [couponCode, setCouponCode] = useState('');
    const [ biayaPajak, setBiayaPajak ] = useState(0);
    // 1. Ambil data biayaPengiriman dari checkoutSlice
    const biayaPengirimanFromStore = useAppSelector((state) => state.checkout.biayaPengiriman) ?? 0;
    const [biayaPengiriman, setBiayaPengiriman] = useState<number>(() => {
        if (typeof window !== 'undefined') {
            const savedDelivery = localStorage.getItem('user_shipping_price');
            if (savedDelivery !== null) return Number(savedDelivery);
        }
        return Number(biayaPengirimanFromStore);
    });

    // 2. Ambil juga biayaLayanan jika ada di slice yang sama (atau berikan default 0)
    const biayaLayanan = useAppSelector((state) => state.checkout.biayaLayanan) ?? 0;
      // 1. Ambil data items dari Redux Store (default ke array kosong jika null/undefined)
        const checkedItems = (useAppSelector((state: RootState) => state.checkout.items) ?? []) as unknown[];
        const getItemsCart = (useAppSelector((state: RootState) => state.cart.items) ?? []) as unknown as CheckoutItem[];      
            // const checkoutGroups: CheckoutList[] = checkedItems.filter((group): group is CheckoutList => Array.isArray(group));
            const checkoutGroups: CheckoutItem[] = checkedItems.flatMap((group) => 
                Array.isArray(group) ? group : [group]
            );
        const checkedItemsStringify: string[] = checkoutGroups.map((chites: CheckoutItem): string => JSON.stringify(chites));
            
  
    const getIdListItemCheck = checkoutGroups.map((item) => item.idList).filter(Boolean);

    const getListItemCheckout: CheckoutItem[] = getIdListItemCheck
              .map((gilic) => getItemsCart.find((gisfy) => (gisfy as CheckoutItem).idList === gilic))
              .filter((item): item is CheckoutItem => Boolean(item));
        // 1. Dapatkan daftar idList yang di-check (tanpa stringify/parse yang berat)

                // 2. Hitung hargaPerIdList SECARA AKURAT langsung dari data checkoutGroups
            const hargaPerIdList = checkoutGroups.reduce((acc, checkedItem) => {
                const id = checkedItem.idList;
                if (id === undefined || id === null) return acc;

                // Cari data item yang bersangkutan di dalam Cart untuk mengambil harga TERBARU (fresh)
                const cartItem = getItemsCart.find((gisfy) => gisfy.idList === id);
                
                // UTAMA: Gunakan harga dari Cart, tapi GUNAKAN QUANTITY dari item yang sedang di-check!
                // Jika data di cartItem tidak ketemu, gunakan harga dari checkedItem itu sendiri sebagai cadangan
                const harga = Number(cartItem?.hargaItem ?? checkedItem.hargaItem ?? 0);
                const qty = Number(checkedItem.quantity ?? cartItem?.quantity ?? 1);
                const totalItem = harga * qty;

                // Akumulasikan total harga berdasarkan idList yang sama
                if (acc[id]) {
                    acc[id] += totalItem;
                } else {
                    acc[id] = totalItem;
                }

                return acc;
            }, {} as Record<string | number, number>);
            // 4. Hitung total HARGA semua produk (Menggunakan data fresh dari getListItemCheckout)
    const totalHargaCart = getListItemCheckout.reduce((accumulator: number, item: CheckoutItem) => {
      const harga = Number(item.hargaItem ?? 0);
      const qty = Number(item.quantity ?? 1); // Default ke 1 jika quantity tidak ada
      return accumulator + (harga * qty);
    }, 0);
    
         // 1. Menghitung total HARGA semua produk
        // const totalHargaList = getListItemCheckout.reduce((accumulator: number, item: CheckoutItem) => {
        // return accumulator + Number(item.hargaItem ?? 0) * Number(item.quantity ?? 0);
        // }, 0); // 0 adalah nilai awal (initial value) angka hitungan
        const totalHargaDiskon = getListItemCheckout.reduce((accumulator: number, item: CheckoutItem) => {
          return accumulator + Number(item.hargaDiskon ?? 0) * Number(item.quantity ?? 0);
        }, 0);
        const totalBiayaPajak = getListItemCheckout.reduce((accumulator: number, item: CheckoutItem) => {
          return accumulator + Number(item.biayaPajak ?? 0) * Number(item.quantity ?? 0);
        }, 0);
    // 2. Menghitung total STOK barang yang tersedia
    const totalStok = getListItemCheckout.reduce((acc: number, item: CheckoutItem) => {
      return acc + Number(item.quantity ?? 0);
    }, 0);

    
    const savedShippingPriceFromRedux = useAppSelector(
     (state: RootState) => state.checkout.biayaPengiriman
    );

// 1. Initialize safely as "" so Server and Client HTML match during hydration
const [selectedShippingPrice, setSelectedShippingPrice] = useState<string>("");

// 2. Load saved localStorage value on client mount, or sync when Redux updates
useEffect(() => {
  const localSaved = localStorage.getItem("user_shipping_price");

  if (
    savedShippingPriceFromRedux !== undefined &&
    savedShippingPriceFromRedux !== null &&
    savedShippingPriceFromRedux > 0
  ) {
    const priceStr = String(savedShippingPriceFromRedux);
    setSelectedShippingPrice(priceStr);
    localStorage.setItem("user_shipping_price", priceStr);
  } else if (localSaved !== null && localSaved !== "") {
    setSelectedShippingPrice(localSaved);
    // Optional: keep Redux in sync if you have a setter action:
    // dispatch(setBiayaPengiriman(Number(localSaved)));
  }
}, [savedShippingPriceFromRedux]);

// 3. Handle manual select change
const handleChangeShippingPrice = (e: React.ChangeEvent<HTMLSelectElement>) => {
  const value = e.target.value;
  setSelectedShippingPrice(value);
  localStorage.setItem("user_shipping_price", value);
  // Optional: dispatch(setBiayaPengiriman(Number(value)));
};

// Numeric shipping cost for display & total calculation
const numericShippingPrice = Number(selectedShippingPrice || 0);

    
    //const totalPayable = totalHargaCart - totalHargaDiskon + biayaPengiriman + biayaLayanan
    
    // 3. Hitung total yang harus dibayar dengan proteksi nilai default
    const totalPayable = 
        (totalHargaCart ?? 0) - 
        (totalHargaDiskon ?? 0) + 
        numericShippingPrice + 
        biayaLayanan;

    
    
    const formatIDR = (value: any) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0 // Menghilangkan ,00 di akhir nominal
        }).format(value || 0);
    };


    return (
        <>
       <div
  id="your_order"
  className="w-full mx-auto antialiased font-sans selection:bg-lime-900 selection:text-white"
>
  {/* Main Order Card Container */}
  <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
    {/* Card Header */}
    <div className="p-5 sm:p-6 border-b border-stone-200/80 bg-stone-50/70 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          Your Order
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 flex flex-wrap items-center gap-1.5">
          <span>You have</span>
          <span className="font-semibold text-lime-900 bg-lime-900/10 px-2.5 py-0.5 rounded-full text-xs">
            {totalStok} items
          </span>
          <span>in your cart</span>
        </p>
      </div>

      <button
        type="button"
        onClick={() => router.push("/cart")}
        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:bg-stone-100 hover:text-slate-900 active:scale-[0.98] shrink-0"
      >
        <svg
          className="w-3.5 h-3.5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2.5"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"
          />
        </svg>
        <span>Ubah Belanja</span>
      </button>
    </div>

    {/* Cart Items List / Empty State */}
    <div className="p-5 sm:p-6 bg-white">
      {getListItemCheckout.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-50 text-slate-400 border border-stone-200/80 shadow-inner">
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
              />
            </svg>
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900">
            Your cart is empty
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-xs">
            Looks like you haven&apos;t added any products to your order summary
            yet.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-stone-100">
          {getListItemCheckout.map((getlic, index) => {
            const qty = Number(getlic?.quantity ?? 1);
            const unitPrice = Number(getlic?.hargaItem ?? 0);
            const unitDiscount = Number(getlic?.hargaDiskon ?? 0);
            const totalHarga = unitPrice * qty;
            const totalDiskon = unitDiscount * qty;
            const hargaAkhirItem = totalHarga - totalDiskon;

            return (
              <div
                key={getlic?.idList || index}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
              >
                {/* Product Thumbnail & Details */}
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <img
                    src={getlic?.productImage || "/placeholder.png"}
                    alt={getlic?.productName || "Product image"}
                    className="w-16 h-16 rounded-xl object-cover border border-stone-200/80 shrink-0 bg-stone-50"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 leading-snug truncate">
                      {getlic?.productName}
                      {getlic?.idList ? ` (${getlic.idList})` : ""}
                    </p>
                    <p className="text-xs font-medium text-lime-900">
                      Jumlah: {qty} Pcs
                    </p>
                    <p className="text-xs text-slate-500">
                      Paket: {formatIDR(unitPrice)}
                    </p>
                    {unitDiscount > 0 && (
                      <p className="text-xs text-emerald-700 font-medium">
                        Diskon: -{formatIDR(unitDiscount)} / pcs
                      </p>
                    )}
                  </div>
                </div>

                {/* Item Final Price */}
                <div className="flex items-center justify-between sm:justify-end pl-[4.875rem] sm:pl-0 shrink-0">
                  <span className="text-xs text-slate-400 sm:hidden">
                    Total Item
                  </span>
                  <span className="text-sm sm:text-base font-bold text-slate-900">
                    {formatIDR(hargaAkhirItem)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>

    {/* Financial Calculation Summary */}
    <div className="p-5 sm:p-6 border-t border-stone-200/80 bg-stone-50/50 space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-600 font-medium">Subtotal</span>
        <span className="font-semibold text-slate-800">
          {formatIDR(totalHargaCart)}
        </span>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-600 font-medium">Discount (-)</span>
        <span className="font-semibold text-emerald-700">
          -{formatIDR(totalHargaDiskon)}
        </span>
      </div>

     <div className="flex items-center justify-between">
        <span className="text-muted-foreground">Pajak : </span>
        <span className="font-medium">{biayaPajak.toFixed(2)}</span>
     </div>                                    
     <div className="flex items-center justify-between">
        <span className="text-muted-foreground">Layanan : </span>
        <span className="font-medium">{biayaLayanan.toFixed(2)}</span>
     </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div className="flex items-center gap-2 min-w-0">
                <span className="text-lime-900 shrink-0" aria-hidden="true">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 01-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0112 0" />
                    <path d="M4.474 15h-.197a1 1 0 00-.969.753l-1.097 4.35a1.5 1.5 0 001.444 1.898L20.344 22a1.5 1.5 0 001.446-1.897l-1.098-4.35a1 1 0 00-.969-.753h-.197" />
                    <circle cx="12" cy="8" r="2" />
                </svg>
                </span>

            <label htmlFor="biaya_kirim" className="sr-only">
                Pilih Pengiriman
             </label>
             <select
                id="biaya_kirim"
                value={selectedShippingPrice}
                onChange={handleChangeShippingPrice}
                required
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-medium text-slate-800 shadow-2xs outline-none transition-colors focus:border-lime-900 focus:ring-2 focus:ring-lime-900/15 cursor-pointer"
              >
                <option value="" disabled>
                    Pilih Pengiriman
                </option>
                <option value="0">Ambil Sendiri (Gratis)</option>
                <option value="5000">Kurir (Rp 5.000)</option>
                <option value="50000">Executive (Rp 50.000)</option>
                </select>
            </div>

            <span className="font-semibold text-slate-800">
                {selectedShippingPrice === "" ? "-" : formatIDR(numericShippingPrice)}
            </span>
            </div>

            <div
                    data-orientation="horizontal"
                    role="separator"
                    aria-orientation="horizontal"
                    data-slot="separator"
                    className="bg-border shrink-0 data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch"
            >
            </div>    
                                        

      <div className="pt-3 border-t border-stone-200 flex items-center justify-between">
        <span className="text-base font-bold text-slate-900">Total Bayar</span>
        <span className="text-lg font-extrabold text-lime-900">
          {/* formatIDR(Number(totalHargaCart ?? 0) - Number(totalHargaDiskon ?? 0))*/}
          {formatIDR(Number(totalPayable) ?? 0)}
        </span>
      </div>
    </div>
  </div>
</div>

        </>
        
    )
}

/*
// TIPS MEMCAH ARRAY UNTUK SATU LIST ITEM
// Menemukan Nilai Per Id List "getListItemCheckout.map"
// 1. Kumpulkan semua item terpilih dari Cart (termasuk yang duplikat idList-nya)
const rawSelectedItems = getIdListItemCheck
  .map((gilic) => getItemsCart.find((gisfy) => gisfy.idList === gilic))
  .filter((item): item is CheckoutItem => Boolean(item));

// 2. Gabungkan & Akumulasikan item yang memiliki idList yang sama
const mergedCheckoutMap = rawSelectedItems.reduce((acc, current) => {
  const id = current.idList;
  if (!id) return acc;

  if (acc[id]) {
    // Jika idList sama ditemukan lagi, akumulasikan nilai-nilainya:
    acc[id].quantity = Number(acc[id].quantity ?? 0) + Number(current.quantity ?? 1);
    acc[id].hargaItem = Number(acc[id].hargaItem ?? 0) + Number(current.hargaItem ?? 0);
    acc[id].hargaDiskon = Number(acc[id].hargaDiskon ?? 0) + Number(current.hargaDiskon ?? 0);
  } else {
    // Jika baru pertama kali ditemukan, buat salinan objeknya
    acc[id] = { 
      ...current,
      quantity: Number(current.quantity ?? 1),
      hargaItem: Number(current.hargaItem ?? 0),
      hargaDiskon: Number(current.hargaDiskon ?? 0)
    };
  }
  return acc;
}, {} as Record<string | number, CheckoutItem>);

// 3. Ubah kembali menjadi Array bersih untuk dipetakan (.map) di UI Anda
const getListItemCheckout: CheckoutItem[] = Object.values(mergedCheckoutMap);

*/
