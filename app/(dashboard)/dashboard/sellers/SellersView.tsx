"use client";

import { useMemo, useState, type FormEvent } from "react";
import sellersData from "@/data/sellers.json";
import { handleGitHubFileRequest } from "@/lib/githubFile";
import EditSellerDialog from "./EditSellerDialog";
import { useDashboard } from "@/app/(dashboard)/dashboard/DashboardContext"

export type SellerStatus = "Active" | "Pending" | "Suspended";
export type SellerTier = "Official Store" | "Verified Seller" | "Regular";

export type Seller = {
  id: string;
  idSeller: string;
  storeName: string;
  storeSlug: string;
  ownerName: string;
  avatar?: string;
  banner?: string;
  tagline?: string;
  email: string;
  phone: string;
  whatsapp?: string;
  address: string;
  district?: string;
  city: string;
  province: string;
  postalCode?: string;
  status: SellerStatus;
  verified: boolean;
  tier: SellerTier;
  rating: number;
  totalReviews: number;
  totalProducts: number;
  totalOrders: number;
  joinedDate: string;
  operationalHours: {
    open: string;
    close: string;
    timezone: string;
    isOpen: boolean;
  };
  bankAccount: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  };
};

const INITIAL_SELLERS: Seller[] = Array.isArray(sellersData)
  ? (sellersData as Seller[])
  : [];

export default function SellersView({
  initialSellers,
  sellersPath = "data/sellers.json",
}: {
  initialSellers?: Seller[];
  sellersPath?: string;
}) {

  const { githubConfig, setActiveTab, setSelectedSellerId } = useDashboard();

  const [sellers, setSellers] = useState<Seller[]>(
    initialSellers ?? INITIAL_SELLERS,
  );
  const [statusFilter, setStatusFilter] = useState<"All" | SellerStatus>("All");
  const [search, setSearch] = useState("");
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [editingSeller, setEditingSeller] = useState<{
    data: Seller;
    isNew: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{
    text: string;
    kind: "success" | "error";
  } | null>(null);

  const stats = useMemo(() => {
    const total = sellers.length;
    const activeCount = sellers.filter((s) => s.status === "Active").length;
    const verifiedCount = sellers.filter((s) => s.verified).length;
    const pendingCount = sellers.filter((s) => s.status === "Pending").length;
    return { total, activeCount, verifiedCount, pendingCount };
  }, [sellers]);

  const filteredSellers = useMemo(() => {
    return sellers.filter((s) => {
      const matchesStatus = statusFilter === "All" || s.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.storeName.toLowerCase().includes(q) ||
        s.ownerName.toLowerCase().includes(q) ||
        s.idSeller.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [sellers, statusFilter, search]);

  async function handleSaveToGitHub(updatedList: Seller[] = sellers) {
    if (!githubConfig.token || !githubConfig.owner || !githubConfig.repo) {
      setNotice({
        text: "Isi Token, Owner, dan Repo di sidebar terlebih dahulu untuk menyimpan ke GitHub.",
        kind: "error",
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const content = JSON.stringify(updatedList, null, 2) + "\n";
      await handleGitHubFileRequest(
        "PUT",
        githubConfig.token,
        {
          owner: githubConfig.owner,
          repo: githubConfig.repo,
          path: sellersPath,
          ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
        },
        { content },
      );
      setNotice({
        text: `Data seller berhasil disimpan ke ${sellersPath} di GitHub!`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan data seller ke GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  function handleViewSellerProducts(idSeller: string) {
    setSelectedSellerId(idSeller);
    setActiveTab("eCommerce");
  }

  async function handleLoadFromGitHub() {
    if (!githubConfig.token || !githubConfig.owner || !githubConfig.repo) {
      setNotice({
        text: "Isi Token, Owner, dan Repo di sidebar terlebih dahulu.",
        kind: "error",
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const result = await handleGitHubFileRequest("GET", githubConfig.token, {
        owner: githubConfig.owner,
        repo: githubConfig.repo,
        path: sellersPath,
        ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
      });
      if (!result.content) throw new Error("Isi file kosong.");
      const parsed = JSON.parse(result.content);
      if (!Array.isArray(parsed)) {
        throw new Error("Format sellers.json harus berupa array root [...].");
      }
      setSellers(parsed as Seller[]);
      setNotice({
        text: `Data seller dimuat dari ${sellersPath}.`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text:
          err instanceof Error
            ? err.message
            : "Gagal memuat data seller dari GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveSellerForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingSeller) return;

    const { data, isNew } = editingSeller;
    const finalized: Seller = {
      ...data,
      storeSlug:
        data.storeSlug.trim() ||
        data.storeName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-"),
    };

    const nextSellers = isNew
      ? [...sellers, finalized]
      : sellers.map((s) => (s.idSeller === finalized.idSeller ? finalized : s));

    setSellers(nextSellers);
    if (selectedSeller?.idSeller === finalized.idSeller) {
      setSelectedSeller(finalized);
    }
    setEditingSeller(null);

    if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
      await handleSaveToGitHub(nextSellers);
    } else {
      setNotice({
        text: isNew
          ? `Toko "${finalized.storeName}" ditambahkan secara lokal.`
          : `Toko "${finalized.storeName}" diperbarui secara lokal.`,
        kind: "success",
      });
    }
  }

  async function handleDeleteSeller(seller: Seller) {
    if (
      !window.confirm(
        `Hapus toko "${seller.storeName}" (${seller.idSeller}) dari marketplace?`,
      )
    ) {
      return;
    }

    const nextSellers = sellers.filter((s) => s.idSeller !== seller.idSeller);
    setSellers(nextSellers);
    if (selectedSeller?.idSeller === seller.idSeller) {
      setSelectedSeller(null);
    }

    if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
      await handleSaveToGitHub(nextSellers);
    } else {
      setNotice({
        text: `Toko "${seller.storeName}" dihapus dari daftar lokal.`,
        kind: "success",
      });
    }
  }

  return (
  <div className="space-y-6">
    {/* Header & GitHub Sync */}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Sellers &amp; Stores
        </h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Kelola merchant marketplace, verifikasi toko, jam operasional, dan rekening pencairan.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() =>
            setEditingSeller({
              isNew: true,
              data: {
                id: `usr-sell-${crypto.randomUUID().slice(0, 4)}`,
                idSeller: `sell-${Math.floor(500 + Math.random() * 499)}`,
                storeName: "",
                storeSlug: "",
                ownerName: "",
                avatar: "",
                tagline: "",
                email: "",
                phone: "",
                whatsapp: "",
                address: "",
                district: "Kec. Cina",
                city: "Kab. Bone",
                province: "Sulawesi Selatan",
                postalCode: "92782",
                status: "Pending",
                verified: false,
                tier: "Regular",
                rating: 5.0,
                totalReviews: 0,
                totalProducts: 0,
                totalOrders: 0,
                joinedDate: new Date().toISOString().slice(0, 10),
                operationalHours: {
                  open: "08:00",
                  close: "21:00",
                  timezone: "WITA",
                  isOpen: true,
                },
                bankAccount: {
                  bankName: "BRI",
                  accountNumber: "",
                  accountHolder: "",
                },
              },
            })
          }
          className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          + Tambah Seller
        </button>

        <button
          type="button"
          onClick={handleLoadFromGitHub}
          disabled={busy}
          className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Muat GitHub
        </button>

        <button
          type="button"
          onClick={() => handleSaveToGitHub()}
          disabled={busy}
          className="rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          Save GitHub
        </button>
      </div>
    </div>

    {/* Notice Banner */}
    {notice && (
      <div
        role="status"
        className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
          notice.kind === "success"
            ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
            : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        }`}
      >
        {notice.text}
      </div>
    )}

    {/* 4 KPI Cards */}
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Total Merchant
        </p>
        <p className="mt-1.5 text-xl font-bold text-zinc-900 dark:text-zinc-100">
          {stats.total} Toko
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Toko Aktif
        </p>
        <p className="mt-1.5 text-xl font-bold text-emerald-600 dark:text-emerald-400">
          {stats.activeCount} Toko
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Terverifikasi
        </p>
        <p className="mt-1.5 text-xl font-bold text-sky-600 dark:text-sky-400">
          {stats.verifiedCount} Merchant
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Menunggu Persetujuan
        </p>
        <p className="mt-1.5 text-xl font-bold text-amber-600 dark:text-amber-400">
          {stats.pendingCount} Toko
        </p>
      </div>
    </section>

    {/* Filter & Search Bar */}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-1.5">
        {(["All", "Active", "Pending", "Suspended"] as const).map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              {status}
            </button>
          );
        })}
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Cari nama toko, owner, ID seller, atau kota..."
        className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none sm:w-72 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />
    </div>

    {/* Responsive Sellers Table */}
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
              <th className="px-4 py-3">Toko &amp; Owner</th>
              <th className="px-4 py-3">Lokasi &amp; Jam</th>
              <th className="px-4 py-3">Performa</th>
              <th className="px-4 py-3">Tier &amp; Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {filteredSellers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-zinc-500">
                  Tidak ada seller yang cocok dengan filter atau pencarian.
                </td>
              </tr>
            ) : (
              filteredSellers.map((seller) => (
                <tr
                  key={seller.idSeller}
                  className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                >
                  {/* Store & Owner */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-xs font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
                        {(seller.storeName.trim() || "??").slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {seller.storeName || "(Tanpa nama)"}
                          </p>
                          {seller.verified && (
                            <span
                              title="Verified Store"
                              className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/15 text-[10px] font-bold text-emerald-600 dark:text-emerald-400"
                            >
                              ✓
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-[11px] text-zinc-500">
                          {seller.idSeller} · Owner: {seller.ownerName || "-"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Location & Hours */}
                  <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-300">
                    <p>{[seller.district, seller.city].filter(Boolean).join(", ") || "-"}</p>
                    <p className="text-[11px] text-zinc-400">
                      {seller.operationalHours.open}–{seller.operationalHours.close}{" "}
                      {seller.operationalHours.timezone}
                    </p>
                  </td>

                  {/* Performance */}
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-amber-600 dark:text-amber-400">
                      ★ {seller.rating.toFixed(1)}{" "}
                      <span className="font-normal text-zinc-400">
                        ({seller.totalReviews})
                      </span>
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {seller.totalProducts} produk · {seller.totalOrders} order
                    </p>
                  </td>

                  {/* Tier & Status */}
                  <td className="px-4 py-3.5">
                    <p className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                      {seller.tier}
                    </p>
                    <span
                      className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        seller.status === "Active"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : seller.status === "Pending"
                            ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {seller.status}
                    </span>
                  </td>

                  {/* Action Buttons */}
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedSeller(seller)}
                        className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        Detail
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingSeller({
                            isNew: false,
                            data: {
                              ...seller,
                              operationalHours: { ...seller.operationalHours },
                              bankAccount: { ...seller.bankAccount },
                            },
                          })
                        }
                        className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteSeller(seller)}
                        disabled={busy}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewSellerProducts(seller.idSeller)}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                      >
                        Lihat Produk Toko ↗
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>

    {/* Seller Detail Modal */}
    {selectedSeller && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        onClick={() => setSelectedSeller(null)}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="seller-detail-title"
          className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <div>
              <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {selectedSeller.idSeller} · {selectedSeller.tier}
              </span>
              <h3
                id="seller-detail-title"
                className="mt-0.5 text-lg font-bold text-zinc-900 dark:text-zinc-100"
              >
                {selectedSeller.storeName}
              </h3>
              {selectedSeller.tagline && (
                <p className="mt-0.5 text-xs text-zinc-500">
                  {selectedSeller.tagline}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedSeller(null)}
              aria-label="Tutup detail seller"
              className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs text-zinc-500 transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              ✕
            </button>
          </div>

          {/* Owner, Bank & Address */}
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                Pemilik &amp; Kontak
              </p>
              <p className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                {selectedSeller.ownerName || "-"}
              </p>
              <p className="text-zinc-600 dark:text-zinc-300">
                {selectedSeller.phone || "-"}
              </p>
              <p className="text-zinc-500">{selectedSeller.email || "-"}</p>
              {selectedSeller.whatsapp && (
                <p className="text-zinc-500">WA: {selectedSeller.whatsapp}</p>
              )}
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                Rekening Pencairan
              </p>
              <p className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                Bank {selectedSeller.bankAccount.bankName}
              </p>
              <p className="font-mono text-zinc-700 dark:text-zinc-300">
                {selectedSeller.bankAccount.accountNumber || "-"}
              </p>
              <p className="text-zinc-500">
                a.n. {selectedSeller.bankAccount.accountHolder || "-"}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                Alamat Toko
              </p>
              <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                {selectedSeller.address || "-"}
              </p>
              <p className="mt-0.5 text-zinc-500">
                {[
                  selectedSeller.district,
                  selectedSeller.city,
                  selectedSeller.province,
                  selectedSeller.postalCode,
                ]
                  .filter(Boolean)
                  .join(", ") || "-"}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                Jam Operasional
              </p>
              <p className="mt-1 font-semibold text-zinc-900 dark:text-zinc-100">
                {selectedSeller.operationalHours.open}–
                {selectedSeller.operationalHours.close}{" "}
                {selectedSeller.operationalHours.timezone}
              </p>
              <span
                className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  selectedSeller.operationalHours.isOpen
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                }`}
              >
                {selectedSeller.operationalHours.isOpen ? "Buka" : "Tutup"}
              </span>
            </div>
          </div>

          {/* Performance strip */}
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="font-semibold text-amber-600 dark:text-amber-400">
                ★ {selectedSeller.rating.toFixed(1)}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                {selectedSeller.totalReviews} ulasan
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                {selectedSeller.totalProducts}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">Produk</p>
            </div>
            <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                {selectedSeller.totalOrders}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">Order</p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setSelectedSeller(null)}
              className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingSeller({
                  isNew: false,
                  data: {
                    ...selectedSeller,
                    operationalHours: { ...selectedSeller.operationalHours },
                    bankAccount: { ...selectedSeller.bankAccount },
                  },
                });
                setSelectedSeller(null);
              }}
              className="rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Edit Seller
            </button>
          </div>
        </div>
      </div>
    )}
    {/* // Inside SellersView.tsx JSX: */}
    <EditSellerDialog
      key={editingSeller?.data.idSeller ?? "closed"}
      open={Boolean(editingSeller)}
      seller={editingSeller?.data ?? null}
      busy={busy}
      onClose={() => setEditingSeller(null)}
      onSave={async (updatedSeller) => {
        const isNew = editingSeller?.isNew ?? false;
        const nextSellers = isNew
          ? [...sellers, updatedSeller]
          : sellers.map((s) =>
              s.idSeller === updatedSeller.idSeller ? updatedSeller : s,
            );

        setSellers(nextSellers);
        if (selectedSeller?.idSeller === updatedSeller.idSeller) {
          setSelectedSeller(updatedSeller);
        }
        setEditingSeller(null);

        if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
          await handleSaveToGitHub(nextSellers);
        } else {
          setNotice({
            text: `Merchant "${updatedSeller.storeName}" diperbarui secara lokal.`,
            kind: "success",
          });
        }
      }}
    />
  </div>
);
}

