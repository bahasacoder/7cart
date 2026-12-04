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
 * Menghasilkan string acak alfanumerik (gunakan hanya di dalam event handler / useEffect)
 */
export function Str_Random(length: number): string {
  if (length <= 0) return "";

  const characters = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";

  // Gunakan crypto.getRandomValues jika tersedia di browser/Node modern agar lebih aman
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const randomValues = new Uint32Array(length);
    crypto.getRandomValues(randomValues);
    for (let i = 0; i < length; i++) {
      result += characters.charAt(randomValues[i] % characters.length);
    }
    return result;
  }

  for (let i = 0; i < length; i++) {
    const randomInd = Math.floor(Math.random() * characters.length);
    result += characters.charAt(randomInd);
  }
  return result;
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
