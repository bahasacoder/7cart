"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAppSelector } from "@/lib/hooks";
import type { RootState } from "@/lib/store";
import type { CheckoutItem } from "./your-order-info";

/**
 * 1. Mengembalikan array ID checkbox yang aktif (sebelumnya tidak mengembalikan nilai apa pun)
 */
export const handleCheckboxChange = (
  e: React.ChangeEvent<HTMLInputElement>,
  getlic?: CheckoutItem
): number[] => {
  const nextChecked = e.target.checked;
  const currentId =
    getlic?.idList !== undefined && getlic?.idList !== null
      ? Number(getlic.idList)
      : NaN;

  const checkedCheckboxes = document.querySelectorAll<HTMLInputElement>(
    'input[name="invoice-item"]:checked'
  );
  const activeSls = Array.from(checkedCheckboxes)
    .map((cb) => Number(cb.value))
    .filter((value) => !Number.isNaN(value));

  if (!Number.isNaN(currentId)) {
    if (nextChecked && !activeSls.includes(currentId)) {
      activeSls.push(currentId);
    }

    if (!nextChecked) {
      const index = activeSls.indexOf(currentId);
      if (index >= 0) activeSls.splice(index, 1);
    }
  }

  return activeSls;
};

/**
 * 2. Format tanggal saat ini (YYYYMMDD-HHMMSS)
 */
export const getFormattedDate = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");

  return `${year}${month}${day}-${hours}${minutes}${seconds}`;
};

/**
 * 3. Generate UUID dengan fallback aman untuk SSR / browser lama
 */
export function generateDateUUID(): string {
  if (typeof window !== "undefined" && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `${getFormattedDate()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * 4. Cek duplikasi Unique Name (mendukung objek tunggal maupun daftar alamat)
 * Mengembalikan `true` jika duplikat ditemukan, `false` jika aman.
 */
export function uniqueNameChecker(
  getDataAddress: Record<string, unknown> | Array<Record<string, unknown>>,
  uniqueName: string,
  firstNamePrimary: string,
  lastNamePrimary: string
): boolean {
  if (!getDataAddress) return false;

  const addressList: Array<Record<string, unknown>> = Array.isArray(
    getDataAddress
  )
    ? getDataAddress
    : "uniqueName" in getDataAddress
    ? [getDataAddress]
    : (Object.values(getDataAddress).filter(
        (val): val is Record<string, unknown> =>
          typeof val === "object" && val !== null
      ) as Array<Record<string, unknown>>);

  const isDuplicate = addressList.some(
    (item) =>
      String(item.uniqueName ?? "").trim().toLowerCase() ===
        uniqueName.trim().toLowerCase() &&
      String(item.firstNamePrimary ?? "").trim().toLowerCase() ===
        firstNamePrimary.trim().toLowerCase() &&
      String(item.lastNamePrimary ?? "").trim().toLowerCase() ===
        lastNamePrimary.trim().toLowerCase()
  );

  if (isDuplicate) {
    alert("Unique Name sudah terdaftar! Silakan gunakan nama lain.");
    return true;
  }

  return false;
}
/**
 * 5. Hook untuk mengambil item checkout, sinkronisasi harga Cart, dan kalkulasi total
 */
export function useAmbilListItemCheckout(idCheckout?: unknown) {
  const [biayaPengiriman, setBiayaPengiriman] = useState<number>(0);
  const [deliveryType, setDeliveryType] = useState<string>("");


  useEffect(() => {
    if (!idCheckout) return; // ✅ Early return is safe INSIDE useEffect
    // fetch items...
  }, [idCheckout]);
  
  // Baca localStorage setelah mount agar aman dari error SSR Next.js
  useEffect(() => {
    const savedPrice = localStorage.getItem("user_shipping_price");
    if (savedPrice !== null && savedPrice !== "") {
      setDeliveryType(savedPrice);
      setBiayaPengiriman(Number(savedPrice) || 0);
    }
  }, []);

  const rawCheckedItems = useAppSelector(
    (state: RootState) => state.checkout.items
  );
  const rawCartItems = useAppSelector((state: RootState) => state.cart.items);

  const {
    getListItemCheckout,
    hargaPerListItem,
    totalHargaCheckout,
    totalHargaDiskon,
    totalBiayaPajak,
    totalQuantity,
  } = useMemo(() => {
    const checkedArray = (
      Array.isArray(rawCheckedItems) ? rawCheckedItems : []
    ) as unknown as Array<CheckoutItem | CheckoutItem[]>;

    const cartArray = (
      Array.isArray(rawCartItems) ? rawCartItems : []
    ) as unknown as CheckoutItem[];

    const flattenedChecked = checkedArray
      .flatMap((group) => (Array.isArray(group) ? group : [group]))
      .filter((item): item is CheckoutItem => {
        if (!item || item.idList === undefined || item.idList === null) {
          return false;
        }
        if (
          idCheckout !== undefined &&
          idCheckout !== null &&
          idCheckout !== ""
        ) {
          return String(item.idCheckout) === String(idCheckout);
        }
        return true;
      });

    // Gabungkan item unik per idList dengan harga fresh dari Cart & quantity dari Checkout
    const uniqueMap = new Map<string, CheckoutItem>();

    for (const checkedItem of flattenedChecked) {
      const key = String(checkedItem.idList);
      const cartItem = cartArray.find((c) => String(c.idList) === key);

      const resolvedQty = Number(
        checkedItem.quantity ?? cartItem?.quantity ?? 1
      );
      const resolvedHarga = Number(
        cartItem?.hargaItem ?? checkedItem.hargaItem ?? 0
      );
      const resolvedDiskon = Number(
        cartItem?.hargaDiskon ?? checkedItem.hargaDiskon ?? 0
      );
      const resolvedPajak = Number(
        cartItem?.biayaPajak ?? checkedItem.biayaPajak ?? 0
      );

      const existing = uniqueMap.get(key);
      if (existing) {
        existing.quantity = Number(existing.quantity ?? 0) + resolvedQty;
      } else {
        uniqueMap.set(key, {
          ...(cartItem ?? checkedItem),
          ...checkedItem,
          hargaItem: resolvedHarga,
          hargaDiskon: resolvedDiskon,
          biayaPajak: resolvedPajak,
          quantity: resolvedQty,
        });
      }
    }

    const finalList = Array.from(uniqueMap.values());
    const perItemMap: Record<string | number, number> = {};
    let subtotalHarga = 0;
    let subtotalDiskon = 0;
    let subtotalPajak = 0;
    let totalQty = 0;

    for (const item of finalList) {
      const qty = Number(item.quantity ?? 1);
      const harga = Number(item.hargaItem ?? 0);
      const diskon = Number(item.hargaDiskon ?? 0);
      const pajak = Number(item.biayaPajak ?? 0);

      const lineTotal = harga * qty;
      if (item.idList !== undefined && item.idList !== null) {
        perItemMap[item.idList] = lineTotal;
      }

      subtotalHarga += lineTotal;
      subtotalDiskon += diskon * qty;
      subtotalPajak += pajak * qty;
      totalQty += qty;
    }

    return {
      getListItemCheckout: finalList,
      hargaPerListItem: perItemMap,
      totalHargaCheckout: subtotalHarga,
      totalHargaDiskon: subtotalDiskon,
      totalBiayaPajak: subtotalPajak,
      totalQuantity: totalQty,
    };
  }, [rawCheckedItems, rawCartItems, idCheckout]);

  const handleDeliveryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setDeliveryType(value);
    localStorage.setItem("user_shipping_price", value);
    setBiayaPengiriman(Number(value) || 0);
  };

  const totalBiayaLayanan = 0;
  const totalPayable = Math.max(
    0,
    totalHargaCheckout -
      totalHargaDiskon +
      totalBiayaPajak +
      totalBiayaLayanan +
      biayaPengiriman
  );

  return {
    getListItemCheckout,
    hargaPerListItem,
    totalHargaDiskon,
    totalBiayaPajak,
    totalBiayaLayanan,
    totalPayable,
    totalHargaCheckout,
    totalQuantity,
    biayaPengiriman,
    deliveryType,
    handleDeliveryChange,
    setBiayaPengiriman,
  };
}