"use client";

import { useState, type FormEvent } from "react";
import type { Seller, SellerStatus, SellerTier } from "./SellersView";

type EditSellerDialogProps = {
  open: boolean;
  seller: Seller | null;
  busy?: boolean;
  onClose: () => void;
  onSave: (updatedSeller: Seller) => void | Promise<void>;
};

export default function EditSellerDialog({
  open,
  seller,
  busy = false,
  onClose,
  onSave,
}: EditSellerDialogProps) {
  const [storeName, setStoreName] = useState(seller?.storeName ?? "");
  const [storeSlug, setStoreSlug] = useState(seller?.storeSlug ?? "");
  const [ownerName, setOwnerName] = useState(seller?.ownerName ?? "");
  const [tagline, setTagline] = useState(seller?.tagline ?? "");
  const [email, setEmail] = useState(seller?.email ?? "");
  const [phone, setPhone] = useState(seller?.phone ?? "");
  const [whatsapp, setWhatsapp] = useState(seller?.whatsapp ?? "");

  const [status, setStatus] = useState<SellerStatus>(seller?.status ?? "Pending");
  const [tier, setTier] = useState<SellerTier>(seller?.tier ?? "Regular");
  const [verified, setVerified] = useState<boolean>(seller?.verified ?? false);

  const [address, setAddress] = useState(seller?.address ?? "");
  const [district, setDistrict] = useState(seller?.district ?? "");
  const [city, setCity] = useState(seller?.city ?? "Kab. Bone");
  const [province, setProvince] = useState(seller?.province ?? "Sulawesi Selatan");
  const [postalCode, setPostalCode] = useState(seller?.postalCode ?? "");

  const [openTime, setOpenTime] = useState(seller?.operationalHours.open ?? "08:00");
  const [closeTime, setCloseTime] = useState(seller?.operationalHours.close ?? "21:00");
  const [timezone, setTimezone] = useState(seller?.operationalHours.timezone ?? "WITA");
  const [isOpen, setIsOpen] = useState<boolean>(seller?.operationalHours.isOpen ?? true);

  const [bankName, setBankName] = useState(seller?.bankAccount.bankName ?? "BRI");
  const [accountNumber, setAccountNumber] = useState(
    seller?.bankAccount.accountNumber ?? "",
  );
  const [accountHolder, setAccountHolder] = useState(
    seller?.bankAccount.accountHolder ?? "",
  );

  if (!open || !seller) return null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!seller) return;

    const cleanName = storeName.trim();
    const generatedSlug =
      storeSlug.trim() ||
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    await onSave({
      ...seller,
      storeName: cleanName,
      storeSlug: generatedSlug,
      ownerName: ownerName.trim(),
      tagline: tagline.trim(),
      email: email.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim(),
      status,
      tier,
      verified,
      address: address.trim(),
      district: district.trim(),
      city: city.trim(),
      province: province.trim(),
      postalCode: postalCode.trim(),
      operationalHours: {
        open: openTime,
        close: closeTime,
        timezone,
        isOpen,
      },
      bankAccount: {
        bankName: bankName.trim(),
        accountNumber: accountNumber.trim(),
        accountHolder: accountHolder.trim(),
      },
    });
  }

  // Shared styles & flags — place just above `return` inside the component.
  // If the modal already receives an `isNew` prop, use `const isNewSeller = isNew;`
  const isNewSeller = !seller.storeName;

  const sellerLabelTextClass = "font-medium text-zinc-700 dark:text-zinc-300";
  const sellerMiniLabelClass =
    "block text-[10px] font-medium text-zinc-500 dark:text-zinc-400";
  const sellerSectionTitleClass =
    "text-[11px] font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500";
  const sellerFieldClass =
    "w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 transition placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900";
  const sellerBoxedFieldClass =
    "w-full min-w-0 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 transition placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";
  const sellerPanelClass =
    "space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60";
  const sellerButtonClass =
    "rounded-xl px-4 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-zinc-900";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-seller-dialog-title"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl space-y-5 overflow-y-auto overscroll-contain rounded-2xl border border-zinc-200 bg-white p-5 text-xs shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div className="min-w-0">
            <span className="block truncate font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              {[seller.idSeller, seller.id].filter(Boolean).join(" · ")}
            </span>
            <h2
              id="edit-seller-dialog-title"
              className="mt-0.5 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              {isNewSeller ? "Tambah Merchant Baru" : `Edit Merchant — ${seller.storeName}`}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {isNewSeller
                ? "Lengkapi profil toko, status verifikasi, jam operasional, dan rekening pencairan."
                : "Perbarui profil toko, status verifikasi, jam operasional, dan rekening pencairan."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Tutup dialog"
            className="shrink-0 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        {/* Identitas & Status */}
        <section className="space-y-3">
          <p className={sellerSectionTitleClass}>Identitas &amp; Status</p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className={sellerLabelTextClass}>
                Nama Toko <span className="text-rose-500" aria-hidden="true">*</span>{" "}
                <code className="rounded bg-zinc-200/70 px-1 py-0.5 font-mono text-[10px] font-normal text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                  storeName
                </code>
              </span>
              <input
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className={sellerFieldClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={sellerLabelTextClass}>
                Slug URL{" "}
                <code className="rounded bg-zinc-200/70 px-1 py-0.5 font-mono text-[10px] font-normal text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                  storeSlug
                </code>
              </span>
              <input
                value={storeSlug}
                onChange={(e) => setStoreSlug(e.target.value)}
                placeholder="polos-bening-frozen-food"
                className={`${sellerFieldClass} font-mono`}
              />
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className={sellerLabelTextClass}>Tagline Toko</span>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Supplier Patty Burger Ayam & Olahan Daging Beku Higienis"
                className={sellerFieldClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={sellerLabelTextClass}>
                Nama Pemilik <span className="text-rose-500" aria-hidden="true">*</span>{" "}
                <code className="rounded bg-zinc-200/70 px-1 py-0.5 font-mono text-[10px] font-normal text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                  ownerName
                </code>
              </span>
              <input
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className={sellerFieldClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={sellerLabelTextClass}>Tier Merchant</span>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as SellerTier)}
                className={sellerFieldClass}
              >
                <option value="Official Store" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                  Official Store
                </option>
                <option value="Verified Seller" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                  Verified Seller
                </option>
                <option value="Regular" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                  Regular
                </option>
              </select>
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className={sellerLabelTextClass}>Status Toko</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SellerStatus)}
                className={`w-full rounded-xl border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 ${
                  status === "Active"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700 focus:border-emerald-500 focus:ring-emerald-500/20 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : status === "Pending"
                      ? "border-amber-300 bg-amber-50 text-amber-700 focus:border-amber-500 focus:ring-amber-500/20 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                      : "border-rose-300 bg-rose-50 text-rose-700 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                }`}
              >
                <option value="Active" className="bg-white text-emerald-700 dark:bg-zinc-900 dark:text-emerald-300">
                  Active
                </option>
                <option value="Pending" className="bg-white text-amber-700 dark:bg-zinc-900 dark:text-amber-300">
                  Pending
                </option>
                <option value="Suspended" className="bg-white text-rose-700 dark:bg-zinc-900 dark:text-rose-300">
                  Suspended
                </option>
              </select>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2.5 transition hover:border-emerald-300 hover:bg-emerald-50/50 sm:col-span-2 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-zinc-300 accent-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-600 dark:accent-emerald-400"
              />
              <span className="block space-y-0.5">
                <span className="block font-medium text-zinc-800 dark:text-zinc-200">
                  Toko Terverifikasi
                </span>
                <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                  Aktifkan badge centang untuk menandai toko ini sudah diverifikasi.
                </span>
              </span>
            </label>
          </div>
        </section>

        {/* Kontak */}
        <section className="space-y-3">
          <p className={sellerSectionTitleClass}>Kontak</p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1.5">
              <span className={sellerLabelTextClass}>
                Email <span className="text-rose-500" aria-hidden="true">*</span>
              </span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="toko@example.com"
                className={sellerFieldClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={sellerLabelTextClass}>
                No. Telepon <span className="text-rose-500" aria-hidden="true">*</span>
              </span>
              <input
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+62 812-4190-5501"
                className={sellerFieldClass}
              />
            </label>

            <label className="block space-y-1.5">
              <span className={sellerLabelTextClass}>WhatsApp (628...)</span>
              <input
                inputMode="numeric"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="6281241905501"
                className={`${sellerFieldClass} font-mono`}
              />
            </label>
          </div>
        </section>

        {/* Alamat Toko */}
        <section className={sellerPanelClass}>
          <p className="font-semibold text-zinc-800 dark:text-zinc-200">Alamat Toko</p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <label className="block space-y-1 sm:col-span-4">
              <span className={sellerMiniLabelClass}>
                Jalan / Kelurahan <span className="text-rose-500" aria-hidden="true">*</span>
              </span>
              <input
                required
                autoComplete="street-address"
                placeholder="Contoh: Jl. Pemuda No. 12"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={sellerBoxedFieldClass}
              />
            </label>

            <label className="block space-y-1">
              <span className={sellerMiniLabelClass}>Kecamatan</span>
              <input
                placeholder="Kec. Cina"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={sellerBoxedFieldClass}
              />
            </label>

            <label className="block space-y-1">
              <span className={sellerMiniLabelClass}>
                Kota / Kab. <span className="text-rose-500" aria-hidden="true">*</span>
              </span>
              <input
                required
                placeholder="Kab. Bone"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className={sellerBoxedFieldClass}
              />
            </label>

            <label className="block space-y-1">
              <span className={sellerMiniLabelClass}>
                Provinsi <span className="text-rose-500" aria-hidden="true">*</span>
              </span>
              <input
                required
                placeholder="Sulawesi Selatan"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className={sellerBoxedFieldClass}
              />
            </label>

            <label className="block space-y-1">
              <span className={sellerMiniLabelClass}>Kode Pos</span>
              <input
                inputMode="numeric"
                placeholder="92782"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className={`${sellerBoxedFieldClass} font-mono`}
              />
            </label>
          </div>
        </section>

        {/* Jam Operasional & Rekening Pencairan */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <section className={sellerPanelClass}>
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                Jam Operasional
              </p>
              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                <input
                  type="checkbox"
                  checked={isOpen}
                  onChange={(e) => setIsOpen(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-zinc-300 accent-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-zinc-600 dark:accent-emerald-400"
                />
                <span>Toko Buka</span>
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="block min-w-0 space-y-1">
                <span className={sellerMiniLabelClass}>Jam Buka</span>
                <input
                  type="time"
                  aria-label="Jam buka"
                  value={openTime}
                  onChange={(e) => setOpenTime(e.target.value)}
                  className={`${sellerBoxedFieldClass} [color-scheme:light] dark:[color-scheme:dark]`}
                />
              </label>

              <label className="block min-w-0 space-y-1">
                <span className={sellerMiniLabelClass}>Jam Tutup</span>
                <input
                  type="time"
                  aria-label="Jam tutup"
                  value={closeTime}
                  onChange={(e) => setCloseTime(e.target.value)}
                  className={`${sellerBoxedFieldClass} [color-scheme:light] dark:[color-scheme:dark]`}
                />
              </label>

              <label className="block min-w-0 space-y-1">
                <span className={sellerMiniLabelClass}>Zona</span>
                <select
                  aria-label="Zona waktu"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className={sellerBoxedFieldClass}
                >
                  <option value="WITA" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                    WITA
                  </option>
                  <option value="WIB" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                    WIB
                  </option>
                  <option value="WIT" className="bg-white text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">
                    WIT
                  </option>
                </select>
              </label>
            </div>
          </section>

          <section className={sellerPanelClass}>
            <p className="font-semibold text-zinc-800 dark:text-zinc-200">
              Rekening Pencairan
            </p>

            <div className="grid grid-cols-3 gap-2">
              <label className="block min-w-0 space-y-1">
                <span className={sellerMiniLabelClass}>Bank</span>
                <input
                  placeholder="BRI"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className={sellerBoxedFieldClass}
                />
              </label>

              <label className="col-span-2 block min-w-0 space-y-1">
                <span className={sellerMiniLabelClass}>No. Rekening</span>
                <input
                  inputMode="numeric"
                  placeholder="012345678901"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className={`${sellerBoxedFieldClass} font-mono`}
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className={sellerMiniLabelClass}>Atas Nama</span>
              <input
                placeholder="Sesuai buku tabungan"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                className={sellerBoxedFieldClass}
              />
            </label>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col-reverse gap-2 border-t border-zinc-200 pt-4 sm:flex-row sm:justify-end dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className={`${sellerButtonClass} border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800`}
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={busy}
            className={`${sellerButtonClass} bg-emerald-600 px-5 text-white shadow-xs hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400`}
          >
            {busy
              ? "Menyimpan..."
              : isNewSeller
                ? "Tambah Seller"
                : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
 
}

