"use client";

import { useMemo, useState, type FormEvent } from "react";
import InvoiceListDialog from "./InvoiceListDialog";
import invoicesData from "@/data/invoices.json";
import type { Invoice } from "../invoices/InvoicesView";
import customersData from "@/data/customers.json";
import { handleGitHubFileRequest } from "@/lib/githubFile";
import { useDashboard } from "@/app/(dashboard)/dashboard/DashboardContext";

export type CustomerLevel = "Regular" | "Silver" | "Gold" | "VIP";

export type Customer = {
  id?: string;
  idCustomer?: string;
  uniqueName?: string;
  avatar?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  notes?: string;
  secondaryAddress?: string;
  secondaryCity?: string;
  secondaryProvince?: string;
  secondaryPostalCode?: string;
  secondaryNotes?: string;
  level?: CustomerLevel;
  [key: string]: unknown;
};

const INITIAL_CUSTOMERS: Customer[] = Array.isArray(customersData)
  ? (customersData as Customer[])
  : ((customersData as { customers?: Customer[] }).customers ?? []);

function getCustomerKey(c: Customer): string {
  return c.idCustomer || c.id || c.uniqueName || c.email || "";
}

function getFullName(c: Customer): string {
  const full = `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim();
  return full || c.uniqueName || c.idCustomer || "Pelanggan";
}

function getInitials(c: Customer): string {
  const first = c.firstName?.[0] ?? "";
  const last = c.lastName?.[0] ?? "";
  return (first + last).toUpperCase() || (c.uniqueName?.[0] ?? "C").toUpperCase();
}

const ALL_INVOICES: Invoice[] = Array.isArray(invoicesData)
  ? (invoicesData as Invoice[])
  : [];

const INITIAL_INVOICES: Invoice[] = Array.isArray(invoicesData)
  ? (invoicesData as Invoice[])
  : [];

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CustomersView({
  initialCustomers,
  customersPath = "data/customers.json",
}: {
  initialCustomers?: Customer[];
  customersPath?: string;
}) {
  const { githubConfig } = useDashboard();

  const [customers, setCustomers] = useState<Customer[]>(
    initialCustomers ?? INITIAL_CUSTOMERS,
  );
  const [levelFilter, setLevelFilter] = useState<"All" | CustomerLevel>("All");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<{
    data: Customer;
    isNew: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{
    text: string;
    kind: "success" | "error";
  } | null>(null);

  const stats = useMemo(() => {
    const total = customers.length;
    const vipCount = customers.filter((c) => c.level === "VIP").length;
    const goldCount = customers.filter((c) => c.level === "Gold").length;
    const dualAddressCount = customers.filter((c) =>
      Boolean(c.secondaryAddress?.trim()),
    ).length;
    return { total, vipCount, goldCount, dualAddressCount };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const matchesLevel =
        levelFilter === "All" || (c.level ?? "Regular") === levelFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        getFullName(c).toLowerCase().includes(q) ||
        (c.idCustomer ?? "").toLowerCase().includes(q) ||
        (c.uniqueName ?? "").toLowerCase().includes(q) ||
        (c.email ?? "").toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q) ||
        (c.city ?? "").toLowerCase().includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [customers, levelFilter, search]);

    
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [invoiceModalCustomer, setInvoiceModalCustomer] = useState<Customer | null>(null);

  async function handleInvoiceStatusChange(
    invoiceId: string,
    nextStatus: Invoice["status"],
  ) {
    const nextInvoices = invoices.map((inv) =>
      inv.id === invoiceId ? { ...inv, status: nextStatus } : inv,
    );
    setInvoices(nextInvoices);

    if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
      setBusy(true);
      try {
        await handleGitHubFileRequest(
          "PATCH",
          githubConfig.token,
          {
            owner: githubConfig.owner,
            repo: githubConfig.repo,
            path: "data/invoices.json",
            ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
          },
          {
            id: invoiceId,
            idKey: "id",
            patch: { status: nextStatus },
          },
        );
        setNotice({
          text: `Status invoice ${invoiceId} diubah ke ${nextStatus} di GitHub.`,
          kind: "success",
        });
      } catch (err) {
        setNotice({
          text:
            err instanceof Error
              ? err.message
              : "Gagal memperbarui status invoice di GitHub.",
          kind: "error",
        });
      } finally {
        setBusy(false);
      }
    }
  }

  async function handleSaveToGitHub(updatedList: Customer[] = customers) {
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
      const content = JSON.stringify({ customers: updatedList }, null, 2) + "\n";
      await handleGitHubFileRequest(
        "PUT",
        githubConfig.token,
        {
          owner: githubConfig.owner,
          repo: githubConfig.repo,
          path: customersPath,
          ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
        },
        { content },
      );
      setNotice({
        text: `Data pelanggan berhasil disimpan ke ${customersPath} di GitHub!`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan data pelanggan ke GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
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
        path: customersPath,
        ...(githubConfig.branch ? { ref: githubConfig.branch } : {}),
      });
      if (!result.content) throw new Error("Isi file kosong.");
      const parsed = JSON.parse(result.content);
      const loaded = Array.isArray(parsed)
        ? (parsed as Customer[])
        : ((parsed as { customers?: Customer[] }).customers ?? []);
      setCustomers(loaded);
      setNotice({
        text: `Data pelanggan dimuat dari ${customersPath}.`,
        kind: "success",
      });
    } catch (err) {
      setNotice({
        text:
          err instanceof Error
            ? err.message
            : "Gagal memuat data pelanggan dari GitHub.",
        kind: "error",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveCustomerForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingCustomer) return;

    const { data, isNew } = editingCustomer;
    const targetKey = getCustomerKey(data);

    const nextCustomers = isNew
      ? [...customers, data]
      : customers.map((c) => (getCustomerKey(c) === targetKey ? data : c));

    setCustomers(nextCustomers);
    if (selectedCustomer && getCustomerKey(selectedCustomer) === targetKey) {
      setSelectedCustomer(data);
    }
    setEditingCustomer(null);

    if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
      await handleSaveToGitHub(nextCustomers);
    } else {
      setNotice({
        text: isNew
          ? `Pelanggan "${getFullName(data)}" ditambahkan secara lokal.`
          : `Data "${getFullName(data)}" diperbarui secara lokal.`,
        kind: "success",
      });
    }
  }

  async function handleDeleteCustomer(customer: Customer) {
    const name = getFullName(customer);
    const key = getCustomerKey(customer);
    if (!window.confirm(`Hapus pelanggan "${name}" (${key})?`)) return;

    const nextCustomers = customers.filter((c) => getCustomerKey(c) !== key);
    setCustomers(nextCustomers);
    if (selectedCustomer && getCustomerKey(selectedCustomer) === key) {
      setSelectedCustomer(null);
    }

    if (githubConfig.token && githubConfig.owner && githubConfig.repo) {
      await handleSaveToGitHub(nextCustomers);
    } else {
      setNotice({
        text: `Pelanggan "${name}" dihapus dari daftar lokal.`,
        kind: "success",
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Customers
          </h1>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Kelola profil pelanggan, level membership, serta alamat utama &amp; sekunder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setEditingCustomer({
                isNew: true,
                data: {
                  id: `usr-${crypto.randomUUID().slice(0, 6)}`,
                  idCustomer: `cust-${Math.floor(100 + Math.random() * 900)}`,
                  uniqueName: "",
                  avatar: "",
                  firstName: "",
                  lastName: "",
                  email: "",
                  phone: "",
                  address: "",
                  city: "",
                  province: "",
                  postalCode: "",
                  notes: "",
                  secondaryAddress: "",
                  secondaryCity: "",
                  secondaryProvince: "",
                  secondaryPostalCode: "",
                  secondaryNotes: "",
                  level: "Regular",
                },
              })
            }
            className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            + Tambah Pelanggan
          </button>

          <button
            type="button"
            onClick={handleLoadFromGitHub}
            disabled={busy}
            className="rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Muat GitHub
          </button>

          <button
            type="button"
            onClick={() => handleSaveToGitHub()}
            disabled={busy}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            {busy ? "Menyimpan..." : "Simpan ke GitHub ↗"}
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            notice.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Total Pelanggan
          </p>
          <p className="mt-1.5 text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {stats.total} Akun
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Member VIP
          </p>
          <p className="mt-1.5 text-xl font-bold text-purple-600 dark:text-purple-400">
            {stats.vipCount} Pelanggan
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Member Gold
          </p>
          <p className="mt-1.5 text-xl font-bold text-amber-600 dark:text-amber-400">
            {stats.goldCount} Pelanggan
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Alamat Ganda
          </p>
          <p className="mt-1.5 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.dualAddressCount} Pelanggan
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["All", "VIP", "Gold", "Silver", "Regular"] as const).map((lvl) => {
            const active = levelFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                    : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, @username, kota, atau ID..."
          className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none sm:w-72 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
        />
      </div>

      {/* Responsive Customers Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Kontak</th>
                <th className="px-4 py-3">Alamat Utama</th>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredCustomers.map((customer) => {
                const key = getCustomerKey(customer);
                const level = customer.level ?? "Regular";
                const customerInvoices = ALL_INVOICES.filter(
                  (inv) => inv.idCustomer === customer.idCustomer,
                );

                return (
                  <tr
                    key={key}
                    className="transition hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                  >
                    {/* Avatar + Name */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
                          {getInitials(customer)}
                        </span>
                        <div>
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {getFullName(customer)}
                          </p>
                          <p className="font-mono text-[11px] text-zinc-500">
                            {customer.idCustomer}
                            {customer.uniqueName ? ` · @${customer.uniqueName}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-zinc-800 dark:text-zinc-200">
                        {customer.phone || "-"}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {customer.email || "-"}
                      </p>
                    </td>

                    {/* Primary Address */}
                    <td className="px-4 py-3.5">
                      <p className="max-w-xs truncate text-zinc-800 dark:text-zinc-200">
                        {customer.address || "-"}
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {[customer.city, customer.province, customer.postalCode]
                          .filter(Boolean)
                          .join(", ") || "-"}
                      </p>
                      {customer.secondaryAddress && (
                        <span className="mt-1 inline-block rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          + Alamat Sekunder
                        </span>
                      )}
                    </td>

                    {/* Linked Invoice Count */}
                    <td className="px-4 py-3.5 font-medium text-zinc-700 dark:text-zinc-300">
                      {customerInvoices.length} Invoice
                    </td>

                    {/* Level Badge */}
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          level === "VIP"
                            ? "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                            : level === "Gold"
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                              : level === "Silver"
                                ? "bg-sky-500/10 text-sky-600 dark:text-sky-400"
                                : "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400"
                        }`}
                      >
                        {level}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInvoiceModalCustomer(customer)}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                        >
                          Invoice ({customerInvoices.length})
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(customer)}
                          className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          Profil
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setEditingCustomer({
                              isNew: false,
                              data: { ...customer },
                            })
                          }
                          className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteCustomer(customer)}
                          disabled={busy}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Customer Modal */}
      {editingCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setEditingCustomer(null)}
        >
          <form
            onSubmit={handleSaveCustomerForm}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <div>
                <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {editingCustomer.data.idCustomer}
                </span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                  {editingCustomer.isNew
                    ? "Tambah Pelanggan Baru"
                    : "Edit Data Pelanggan"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs text-zinc-500 hover:bg-zinc-100 dark:border-zinc-700"
              >
                ✕
              </button>
            </div>

            {/* Basic Profile Fields */}
            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Nama Depan (`firstName`) *
                </span>
                <input
                  required
                  value={editingCustomer.data.firstName ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        firstName: e.target.value,
                      },
                    })
                  }
                  placeholder="Rina"
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Nama Belakang (`lastName`)
                </span>
                <input
                  value={editingCustomer.data.lastName ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        lastName: e.target.value,
                      },
                    })
                  }
                  placeholder="Wulandari"
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Username (`uniqueName`)
                </span>
                <input
                  value={editingCustomer.data.uniqueName ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        uniqueName: e.target.value,
                      },
                    })
                  }
                  placeholder="rina.wulandari"
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Level Membership
                </span>
                <select
                  value={editingCustomer.data.level ?? "Regular"}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        level: e.target.value as CustomerLevel,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="Regular">Regular</option>
                  <option value="Silver">Silver</option>
                  <option value="Gold">Gold</option>
                  <option value="VIP">VIP</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Telepon / WhatsApp *
                </span>
                <input
                  required
                  value={editingCustomer.data.phone ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        phone: e.target.value,
                      },
                    })
                  }
                  placeholder="+62 812-4410-8821"
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Email
                </span>
                <input
                  type="email"
                  value={editingCustomer.data.email ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        email: e.target.value,
                      },
                    })
                  }
                  placeholder="rina@example.com"
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>
            </div>

            {/* Primary Address Section */}
            <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                Alamat Utama
              </p>

              <input
                placeholder="Jalan / Nomor Rumah / Kelurahan"
                value={editingCustomer.data.address ?? ""}
                onChange={(e) =>
                  setEditingCustomer({
                    ...editingCustomer,
                    data: { ...editingCustomer.data, address: e.target.value },
                  })
                }
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  placeholder="Kota / Kabupaten"
                  value={editingCustomer.data.city ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: { ...editingCustomer.data, city: e.target.value },
                    })
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <input
                  placeholder="Provinsi"
                  value={editingCustomer.data.province ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        province: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <input
                  placeholder="Kode Pos"
                  value={editingCustomer.data.postalCode ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        postalCode: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>

              <input
                placeholder="Catatan alamat utama (opsional)"
                value={editingCustomer.data.notes ?? ""}
                onChange={(e) =>
                  setEditingCustomer({
                    ...editingCustomer,
                    data: {
                      ...editingCustomer.data,
                      notes: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>

            {/* Secondary Address Section */}
            <div className="space-y-2.5 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                Alamat Sekunder (Opsional)
              </p>

              <input
                placeholder="Alamat kedua (kantor / rumah lain)"
                value={editingCustomer.data.secondaryAddress ?? ""}
                onChange={(e) =>
                  setEditingCustomer({
                    ...editingCustomer,
                    data: {
                      ...editingCustomer.data,
                      secondaryAddress: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  placeholder="Kota / Kabupaten"
                  value={editingCustomer.data.secondaryCity ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        secondaryCity: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <input
                  placeholder="Provinsi"
                  value={editingCustomer.data.secondaryProvince ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        secondaryProvince: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <input
                  placeholder="Kode Pos"
                  value={editingCustomer.data.secondaryPostalCode ?? ""}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      data: {
                        ...editingCustomer.data,
                        secondaryPostalCode: e.target.value,
                      },
                    })
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>

              <input
                placeholder="Catatan alamat sekunder (opsional)"
                value={editingCustomer.data.secondaryNotes ?? ""}
                onChange={(e) =>
                  setEditingCustomer({
                    ...editingCustomer,
                    data: {
                      ...editingCustomer.data,
                      secondaryNotes: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950"
              >
                {busy ? "Menyimpan..." : "Simpan Pelanggan"}
              </button>
            </div>
          </form>
        </div>
      )}
      <InvoiceListDialog
        key={invoiceModalCustomer?.idCustomer ?? "closed-invoices"}
        open={Boolean(invoiceModalCustomer)}
        title={`Invoice — ${invoiceModalCustomer ? getFullName(invoiceModalCustomer) : ""}`}
        subtitle={`ID Customer: ${invoiceModalCustomer?.idCustomer ?? "-"}`}
        invoices={invoices.filter(
          (inv) =>
            Boolean(invoiceModalCustomer?.idCustomer) &&
            inv.idCustomer === invoiceModalCustomer?.idCustomer,
        )}
        onClose={() => setInvoiceModalCustomer(null)}
        onStatusChange={handleInvoiceStatusChange}
      />

    </div>
  );
}
