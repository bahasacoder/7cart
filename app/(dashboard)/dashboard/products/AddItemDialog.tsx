"use client";

import { FormEvent, useState } from "react";
import type { ProductItem } from "@/types/product";

type AddItemDialogProps = {
  open: boolean;
  productName?: string;
  defaultImage?: string;
  initialItem?: ProductItem | null;
  onClose: () => void;
  onSave: (item: ProductItem, isNew: boolean) => void;
};

const PRESET_FITUR = ["premium", "frozen", "halal", "best-seller"];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AddItemDialog({
  open,
  productName = "Produk",
  defaultImage = "",
  initialItem = null,
  onClose,
  onSave,
}: AddItemDialogProps) {
  const isNew = !initialItem;

  const [idItem] = useState(
    () => initialItem?.idItem || `ITEM-${crypto.randomUUID().slice(0, 8)}`,
  );
  const [namaItem, setNamaItem] = useState(initialItem?.namaItem ?? "isi 5");
  const [imageUrl, setImageUrl] = useState(
    initialItem?.imagesItem?.[0] ?? defaultImage,
  );
  const [size, setSize] = useState(initialItem?.size ?? "5");
  const [unit, setUnit] = useState(initialItem?.unit ?? "pcs");
  const [netto, setNetto] = useState(initialItem?.netto ?? "5");
  const [dimensi, setDimensi] = useState(
    initialItem?.dimensi ?? "25cm x 25cm x 25cm",
  );
  const [hargaItem, setHargaItem] = useState<number>(
    initialItem?.hargaItem ?? 15000,
  );
  const [hargaDiskon, setHargaDiskon] = useState<number>(
    initialItem?.hargaDiskon ?? 0,
  );
  const [nilaiDiskon, setNilaiDiskon] = useState<number>(
    initialItem?.nilaiDiskon ?? 0,
  );
  const [stokItem, setStokItem] = useState<number>(initialItem?.stokItem ?? 1);
  const [fitur, setFitur] = useState<string[]>(
    initialItem?.fitur ?? ["premium"],
  );
  const [customFitur, setCustomFitur] = useState("");

  if (!open) return null;

  const hargaAkhir = Math.max(0, hargaItem - hargaDiskon);

  function handleHargaChange(newHarga: number) {
    const safeHarga = Math.max(0, newHarga);
    setHargaItem(safeHarga);
    if (nilaiDiskon > 0) {
      setHargaDiskon(Math.round((safeHarga * nilaiDiskon) / 100));
    } else if (hargaDiskon > safeHarga) {
      setHargaDiskon(safeHarga);
    }
  }

  function handleNilaiDiskonChange(newPersen: number) {
    const clamped = Math.min(100, Math.max(0, newPersen));
    setNilaiDiskon(clamped);
    setHargaDiskon(Math.round((hargaItem * clamped) / 100));
  }

  function handleHargaDiskonChange(newPotongan: number) {
    const clamped = Math.min(hargaItem, Math.max(0, newPotongan));
    setHargaDiskon(clamped);
    setNilaiDiskon(hargaItem > 0 ? Math.round((clamped / hargaItem) * 100) : 0);
  }

  function toggleFitur(tag: string) {
    setFitur((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function handleAddCustomFitur() {
    const trimmed = customFitur.trim().toLowerCase();
    if (trimmed && !fitur.includes(trimmed)) {
      setFitur((prev) => [...prev, trimmed]);
    }
    setCustomFitur("");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const payload: ProductItem = {
      idItem,
      namaItem: namaItem.trim(),
      imagesItem: imageUrl.trim() ? [imageUrl.trim()] : [],
      size: size.trim(),
      unit: unit.trim() || "pcs",
      netto: netto.trim(),
      dimensi: dimensi.trim(),
      hargaItem,
      hargaDiskon,
      nilaiDiskon,
      stokItem,
      fitur,
    };
    onSave(payload, isNew);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-item-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <span className="font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              {idItem}
            </span>
            <h2
              id="add-item-dialog-title"
              className="mt-0.5 text-lg font-bold text-zinc-900 dark:text-zinc-100"
            >
              {isNew ? "Tambah Varian Kemasan" : "Edit Varian Kemasan"}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Produk: <strong className="text-zinc-700 dark:text-zinc-200">{productName}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Nama Varian & Stok */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                Nama Varian Kemasan *
              </span>
              <input
                required
                value={namaItem}
                onChange={(e) => setNamaItem(e.target.value)}
                placeholder="Contoh: isi 4, isi 5, isi 10"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                Stok (Pack) *
              </span>
              <input
                type="number"
                min={0}
                required
                value={stokItem}
                onChange={(e) => setStokItem(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>
          </div>

          {/* URL Gambar + Live Preview */}
          <div className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <img
              src={imageUrl || "/placeholder.jpg"}
              alt="Preview kemasan"
              className="h-16 w-16 shrink-0 rounded-lg border border-zinc-200 bg-white object-cover dark:border-zinc-700 dark:bg-zinc-900"
            />
            <label className="block min-w-0 flex-1 space-y-1.5">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                URL Gambar Varian (`imagesItem`)
              </span>
              <input
                type="url"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://iili.io/..."
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-mono text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </label>
          </div>

          {/* Size, Netto, Unit, Dimensi */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <label className="block space-y-1.5">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Size</span>
              <input
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="5"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Netto</span>
              <input
                value={netto}
                onChange={(e) => setNetto(e.target.value)}
                placeholder="5"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Unit</span>
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="pcs / gram"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>

                        <label className="block space-y-1.5">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">Dimensi</span>
              <input
                value={dimensi}
                onChange={(e) => setDimensi(e.target.value)}
                placeholder="10cm x 10cm x 10cm"
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </label>
          </div>

          {/* Harga, Diskon (%) & Potongan Diskon (Rp) */}
          <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Harga Normal (Rp) *
                </span>
                <input
                  type="number"
                  min={0}
                  required
                  value={hargaItem}
                  onChange={(e) => handleHargaChange(Number(e.target.value) || 0)}
                  placeholder="150000"
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Diskon (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={nilaiDiskon}
                  onChange={(e) => handleNilaiDiskonChange(Number(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Potongan Diskon (Rp)
                </span>
                <input
                  type="number"
                  min={0}
                  max={hargaItem}
                  value={hargaDiskon}
                  onChange={(e) => handleHargaDiskonChange(Number(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </label>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 pt-2.5 dark:border-zinc-800">
              <span className="text-zinc-500 dark:text-zinc-400">Harga Jual Akhir:</span>
              <div className="text-right">
                {hargaDiskon > 0 && (
                  <span className="mr-2 text-[11px] text-zinc-400 line-through">
                    {formatRupiah(hargaItem)}
                  </span>
                )}
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {formatRupiah(hargaAkhir)}
                </span>
              </div>
            </div>
          </div>

          {/* Tag Fitur (`fitur`) */}
          <div className="space-y-2">
            <span className="block font-medium text-zinc-700 dark:text-zinc-300">
              Tag Fitur Kemasan
            </span>

            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set([...PRESET_FITUR, ...fitur])).map((tag) => {
                const active = fitur.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleFitur(tag)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                      active
                        ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950"
                        : "border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    {active ? `✓ ${tag}` : `+ ${tag}`}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                value={customFitur}
                onChange={(e) => setCustomFitur(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomFitur();
                  }
                }}
                placeholder="Tambah tag fitur lain (misal: vacuum-sealed)..."
                className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={handleAddCustomFitur}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                Tambah
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-300 px-4 py-2 font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white shadow-xs transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              {isNew ? "Tambahkan Varian" : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

