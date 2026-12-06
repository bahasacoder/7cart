"use client";

import { ChevronDown, CreditCard, Landmark, Wallet } from "lucide-react";

export interface PaymentOption {
  value: string;
  label: string;
  sublabel?: string;
}

export interface PaymentGroup {
  step: string;
  title: string;
  subtitle?: string;
  icon?: "bank" | "ewallet" | "cod";
  options: PaymentOption[];
}

export const DEFAULT_PAYMENT_GROUPS: PaymentGroup[] = [
  {
    step: "1",
    title: "Transfer Bank",
    subtitle: "Konfirmasi bukti transfer maksimal 1x6 jam",
    icon: "bank",
    options: [
      { value: "bca", label: "Bank BCA", sublabel: "Transfer Manual / m-Banking" },
      { value: "bri", label: "Bank BRI", sublabel: "Transfer Manual / BRImo" },
      { value: "mandiri", label: "Bank Mandiri", sublabel: "Transfer Manual / Livin'" },
    ],
  },
  {
    step: "2",
    title: "Dompet Digital (E-Wallet)",
    subtitle: "Pembayaran instan via aplikasi",
    icon: "ewallet",
    options: [
      { value: "gopay", label: "GoPay", sublabel: "Transfer / QRIS" },
      { value: "ovo", label: "OVO", sublabel: "Transfer sesama OVO / Bank" },
      { value: "dana", label: "DANA", sublabel: "Transfer / Saldo DANA" },
    ],
  },
  {
    step: "3",
    title: "Bayar di Tempat / Ambil",
    subtitle: "Khusus area Sibulue & Kabupaten Bone",
    icon: "cod",
    options: [
      { value: "cod", label: "COD (Bayar di Tempat)", sublabel: "Area Kab. Bone" },
      { value: "pickup", label: "Ambil di Lokasi", sublabel: "Desa Pattiro Bajo, Sibulue" },
    ],
  },
];

interface PaymentSelectorProps {
  PAYMENT_GROUPS?: PaymentGroup[];
  selectedPayment: string;
  onPaymentChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export default function PaymentMethodSelector({
  PAYMENT_GROUPS = DEFAULT_PAYMENT_GROUPS,
  selectedPayment,
  onPaymentChange,
}: PaymentSelectorProps) {
  // Find active group & option details to display summary badge below select
  const activeGroup = PAYMENT_GROUPS.find((group) =>
    group.options.some((opt) => opt.value === selectedPayment)
  );
  const activeOption = activeGroup?.options.find(
    (opt) => opt.value === selectedPayment
  );

  const renderIcon = (type?: string) => {
    switch (type) {
      case "bank":
        return <Landmark className="w-5 h-5 text-lime-900" />;
      case "ewallet":
        return <Wallet className="w-5 h-5 text-lime-900" />;
      default:
        return <CreditCard className="w-5 h-5 text-lime-900" />;
    }
  };

  return (
    <section className="w-full">
      <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <label
              htmlFor="paymentMethodSelect"
              className="block text-lg sm:text-xl font-bold text-slate-900"
            >
              Pilih Metode Pembayaran
            </label>
            <p className="text-xs sm:text-sm text-slate-500">
              Pilih kategori dan metode pembayaran yang Anda inginkan.
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-lime-900/10 shrink-0">
            {renderIcon(activeGroup?.icon)}
          </div>
        </div>

        {/* Native Accessible Select with Optgroup */}
        <div className="relative">
          <select
            id="paymentMethodSelect"
            name="paymentMethod"
            value={selectedPayment}
            onChange={onPaymentChange}
            required
            className="w-full appearance-none rounded-xl border border-stone-300 bg-stone-50/70 hover:bg-stone-50 focus:bg-white px-4 py-3.5 pr-11 text-sm sm:text-base font-semibold text-slate-900 shadow-2xs transition-all outline-none focus:border-lime-900 focus:ring-3 focus:ring-lime-900/15 cursor-pointer"
          >
            <option value="" disabled>
              -- Pilih Metode Pembayaran --
            </option>

            {(PAYMENT_GROUPS ?? []).map((group) => (
              <optgroup
                key={group.step}
                label={`Opsi ${group.step} — ${group.title}`}
                className="font-bold text-slate-800 bg-white"
              >
                {(group.options ?? []).map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="font-normal text-slate-700"
                  >
                    {option.label}
                    {option.sublabel ? ` (${option.sublabel})` : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          {/* Custom Dropdown Chevron */}
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        </div>

        {/* Selected Method Summary Banner */}
        {activeOption && activeGroup && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-lime-900/5 border border-lime-900/20 px-4 py-3 text-xs sm:text-sm">
            <div className="space-y-0.5">
              <p className="font-semibold text-lime-950">
                {activeOption.label}{" "}
                <span className="font-normal text-lime-900">
                  ({activeGroup.title})
                </span>
              </p>
              {activeOption.sublabel && (
                <p className="text-slate-600 text-xs">
                  {activeOption.sublabel}
                </p>
              )}
            </div>
            <span className="shrink-0 rounded-full bg-lime-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Opsi {activeGroup.step}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
