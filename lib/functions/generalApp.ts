/**
 * Memformat angka ke mata uang Rupiah (aman jika value null/undefined/NaN)
 */
export const formatRupiah = (value: number | string | null | undefined): string => {
  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) return "Rp 0";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numericValue);
};

/**
 * Membuat ID unik khusus item/sesi keranjang (aman untuk Next.js SSR/Prerender)
 * Contoh output: "CART-8f92a1b4"
 */
export function generateCartId(prefix: string = "CART"): string {
  // Jika terpanggil di server saat prerender, kembalikan fallback statis
  if (typeof window === "undefined") {
    return `${prefix}-TEMP`;
  }

  // Gunakan crypto.randomUUID() bawaan browser modern jika tersedia
  if (window.crypto?.randomUUID) {
    const shortUuid = window.crypto.randomUUID().split("-")[0];
    return `${prefix}-${shortUuid}`;
  }

  // Fallback jika browser lama
  const characters = "abcdefghijklmnopqrstuvwxyz0123456789";
  let randomPart = "";
  for (let i = 0; i < 8; i++) {
    randomPart += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return `${prefix}-${randomPart}`;
  // id: generateCartId("ITEM"), // Contoh hasil: "ITEM-3a9c10ef"
}

/**
 * Menghasilkan UUID v4 standar (contoh: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d")
 * Aman untuk Next.js App Router & Static Export
 */

export function generateUUID(): string {
  // Cegah pemanggilan crypto.randomUUID() saat proses prerender di server
  if (typeof window === "undefined") {
    return "00000000-0000-4000-8000-000000000000";
  }

  // Gunakan crypto.randomUUID() standar jika tersedia (HTTPS / localhost)
  if (typeof window.crypto?.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  // Fallback standar UUID v4 jika diakses via HTTP lokal (non-HTTPS)
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const r = (Math.random() * 16) | 0;
    const v = char === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// export function formatRibuan(amount: number): string {
//   return new Intl.NumberFormat("id-ID", {
//     minimumFractionDigits: 0,
//     maximumFractionDigits: 0,
//   }).format(amount);
// }
export function formatRibuan(amount: number | string): string {
  const numericValue = Math.round(Number(amount) || 0);
  return numericValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export const formatIDR = (amount: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount)

// Fungsi pembantu (helper) untuk mendapatkan tanggal lokal hari ini ("YYYY-MM-DD")
export const getTodayDate = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`; // Contoh hasil hari ini: "2026-12-02"
};

export const formatTanggalWITA = (dateInput?: string | Date | null): string => {
  if (!dateInput) return "-";
  const parsed = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);

  const tanggal = parsed.toLocaleDateString("id-ID", {
    timeZone: "Asia/Makassar",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const waktu = parsed.toLocaleTimeString("id-ID", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${tanggal}, ${waktu} WITA`;
};