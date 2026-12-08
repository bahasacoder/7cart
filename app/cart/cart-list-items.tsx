"use client"
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { addItemToCheckout } from '@/lib/features/checkout/checkoutSlice';
import { removeListItemFromCart, removeItemFromCart, onUpdateQuantity, clearCart } from '@/lib/features/cart/cartSlice';

import CartListItem from "./CartListItem";
import { generateCartId } from '@/actions/generalFunctions';

// 1. Definisikan tipe untuk props di Child
interface CartComponentProps {
  items: any[];
  totalItems: number;
  subTotal: number;
  totalDiscount: number;
  payable: number;
  onItemCheck: (item: any, checked: boolean) => void;
  onClearSuccess?: () => void; // 
}

export default function CartListItems({ items, totalItems, subTotal, totalDiscount, payable, onItemCheck, onClearSuccess  }: CartComponentProps 
 ) {
  const router = useRouter();
  
  const [itemChecked, setItemChecked] = useState<string[]>([]);
  const [itemsChecked, setItemsChecked] = useState<string[]>([]);
  const [newItemsChecked, setNewItemsChecked] = useState<string[]>([]);
  const [idCheckout, setIdCheckout] = useState<string>('');

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []); 

const displayTotalItems = mounted ? totalItems : 0;
  
  const dispatch = useAppDispatch();
  
      function Str_Random(length: number) {
        let result = '';
        const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
        
        // Loop to generate characters for the specified length
        for (let i = 0; i < length; i++) {
            const randomInd = Math.floor(Math.random() * characters.length);
            result += characters.charAt(randomInd);
        }
        return result;
    }

    const handleItemChecked = (item: any, checked: boolean): void => {
      if (item.idList === undefined) return;

      const id = String(item.idList);
      setItemsChecked((prevChecked) => {
        if (checked) {
          return prevChecked.includes(id) ? prevChecked : [...prevChecked, id];
        }
        return prevChecked.filter((itemId) => itemId !== id);
      });
      onItemCheck(item, checked);
      console.log(`Item ${item.name} (ID: ${id}) checked: ${checked}`);
    };
  
//
const handleProceedToCheckout = (itemsChecked: Array<string | number>) => {
  const normalizedCheckedIds = Array.isArray(itemsChecked)
    ? itemsChecked.map((id) => String(id))
    : [];

  if (normalizedCheckedIds.length === 0) {
    alert("Mohon pilih minimal satu item untuk melanjutkan ke checkout.");
    return;
  }

  // const selectedItems = itemsChecked.join(', ');
  //     console.log(Array.isArray(itemsChecked));

  // 1. Buat ID Checkout unik
  const newCheckoutId = generateCartId("CK-"); // Atau gunakan generateCartId() jika tersedia
  setIdCheckout(newCheckoutId);

  // 2. Filter detail item lengkap dari state `items` berdasarkan idList yang dicentang
  const checkoutItems = items.filter(
    (item) => item.idList !== undefined && itemsChecked.includes(String(item.idList))
  );

  if (checkoutItems.length === 0) {
    alert("Item yang dipilih tidak ditemukan di keranjang.");
    return;
  }
  // 3. Simpan ID yang dicentang tanpa duplikasi
  const uniqueCheckedIds = Array.from(new Set([...itemChecked, ...normalizedCheckedIds]));
  setNewItemsChecked(uniqueCheckedIds);

  // 4. Susun payload lengkap (format seragam dengan cart-resume-items.tsx)
  const checkoutPayload = {
    idCheckout: newCheckoutId,
    items: checkoutItems.map((item) => ({
      ...item,
      idCheckout: newCheckoutId,
    })),
    biayaPengiriman: 0, // Akan dihitung/diperbarui pada halaman checkout
    biayaPajak: 0,
    biayaLayanan: 0,
  };

  // 5. Kirim data ke Redux checkoutSlice dan arahkan ke halaman checkout
  dispatch(addItemToCheckout(checkoutPayload as any));
  router.push("/checkout");
};

  function handleClearCart(event: React.MouseEvent<HTMLButtonElement>): void {
    event.preventDefault();
     if (confirm('Are you sure you want to clear the cart?')) {
    // 1. Bersihkan data di Redux Store
    dispatch(clearCart());
    setItemChecked([]);
    setItemsChecked([]);
    setNewItemsChecked([]);

    if (onClearSuccess) {
        onClearSuccess();
      }
      
      console.log('Cart cleared successfully.');
  }
    
  }

  const dummyItem = { idList: 'item-123', name: 'Sepatu Running' };

  return (
    <>
    {/* ------ */}
            <div className=" w-full space-y-3 px-6 lg:col-span-2">

               {/* Header Section */}
              <div className="flex flex-col gap-1 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                  Your Cart
                </h2>
                <div className="flex items-center gap-1.5 text-sm text-gray-500 sm:text-base">
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-900 sm:text-sm">
                    {displayTotalItems}
                  </span>
                  <span>{displayTotalItems === 1 ? "item" : "items"} in cart</span>
                </div>
              </div>

              {!mounted ? (
                <div className="py-12 text-center text-sm text-gray-400">
                  Memuat keranjang...
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <svg
                    className="size-16 text-gray-300 mb-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    xmlns="http://w3.org"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  <p className="text-lg font-medium text-gray-900">Your cart is empty</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Add items to your cart to see them here.
                  </p>

                  {/* Link / Button menuju halaman produk */}
                  <a
                    href="/products"
                    className="mt-6 inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
                  >
                    Browse Products
                  </a>
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-gray-200">
                    {items.map((item, index) => (
                      <li key={item.idList ?? `cart-item-${index}`}>
                        <CartListItem
                          item={item}
                          onRemove={() => {
                            if (item.idList !== undefined) {
                              dispatch(removeListItemFromCart(item.idList));
                            }
                          }}
                          onUpdateQuantity={() => {
                            if (item.idList !== undefined) {
                              dispatch(
                                onUpdateQuantity({
                                  idList: item.idList,
                                  quantity: item.quantity,
                                })
                              );
                            }
                          }}
                          onChecked={handleItemChecked}
                        />
                      </li>
                    ))}
                  </ul>

                  {/* Summary Box & Primary Action */}
                  <div className="space-y-4 rounded-lg bg-gray-50 p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-medium text-gray-900">
                        Total Payable
                      </span>
                      <span className="text-2xl font-bold text-gray-900">
                        ${payable.toFixed(2)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleProceedToCheckout(itemsChecked)}
                      disabled={false}
                      className="flex w-full items-center justify-center rounded-lg bg-zinc-900 px-6 py-3 text-base font-semibold text-white shadow-sm transition-all hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Item Count to Checkout ({itemsChecked.length})
                    </button>
                  </div>

                  {/* Secondary Actions Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <button
                      type="button"
                      onClick={handleClearCart}
                      className="rounded border px-4 py-2 font-medium text-red-600 transition-colors hover:text-red-700"
                    >
                      Clear Entire Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => router.refresh()}
                      className="flex items-center gap-1.5 rounded-md border bg-white px-4 py-2 font-medium text-gray-600 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900"
                    >
                      <svg
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        xmlns="http://w3.org"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
                        />
                      </svg>
                      Refresh State
                    </button>
                  </div>
                </>
              )}
                
          </div>
          
    {/* ------ */}
    </>
  )
}
