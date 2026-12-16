"use client";

import { FormEvent, useState } from "react";

export type NavItem = {
  label: string;
  badge?: string;
  active?: boolean;
};

export type NavGroup = {
  section: string;
  items: NavItem[];
};

export const NAV_GROUPS: NavGroup[] = [
  {
    section: "Overview",
    items: [
      { label: "Dashboard", active: true },
      { label: "Analytics" },
      { label: "eCommerce" },
      { label: "CRM" },
    ],
  },
  {
    section: "Commerce",
    items: [
      { label: "Orders", badge: "12" },
      { label: "Products" },      
      { label: "Categories" },
      { label: "Sellers" },
      { label: "Customers" },
      { label: "Invoices" },
    ],
  },
];

type SidebarContentProps = {
  navGroups?: NavGroup[];
  activeTab: string;
  onSelectTab: (label: string) => void;
  onCloseMobile?: () => void;
  brandName?: string;
  brandInitial?: string;
  userName?: string;
  userRole?: string;
  userInitials?: string;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  // Optional GitHub Repo Props
  token?: string;
  setToken?: (value: string) => void;
  owner?: string;
  setOwner?: (value: string) => void;
  repo?: string;
  setRepo?: (value: string) => void;
  path?: string;
  setPath?: (value: string) => void;
  branch?: string;
  setBranch?: (value: string) => void;
  targetReady?: boolean;
  busy?: boolean;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
};

export default function SidebarContent({
  navGroups = NAV_GROUPS,
  activeTab,
  onSelectTab,
  onCloseMobile,
  brandName = "Pasar Bone",
  brandInitial = "PB",
  userName = "Aigars S.",
  userRole = "Admin",
  userInitials = "AS",
  darkMode = false,
  onToggleDarkMode,
  token = "",
  setToken,
  owner = "",
  setOwner,
  repo = "",
  setRepo,
  path = "data/database.json",
  setPath,
  branch = "",
  setBranch,
  targetReady = false,
  busy = false,
  onSubmit,
}: SidebarContentProps) {
  const [showToken, setShowToken] = useState(false);

  return (
    <div
      className={`${darkMode ? "dark" : ""} flex h-full flex-col justify-between bg-white px-3 py-4 text-zinc-800 dark:bg-zinc-950 dark:text-zinc-200`}
    >
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
              {brandInitial}
            </span>
            <span className="text-sm font-semibold tracking-tight">{brandName}</span>
          </div>

          <div className="flex items-center gap-1">
            {onToggleDarkMode && (
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label="Toggle dark mode"
                className="rounded-md p-1.5 text-xs text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
              >
                {darkMode ? "☀" : "☾"}
              </button>
            )}
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 lg:hidden dark:hover:bg-zinc-900"
                aria-label="Close sidebar"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-4">
          {navGroups.map((group) => (
            <div key={group.section}>
              <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                {group.section}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = activeTab === item.label;
                  return (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(item.label);
                          onCloseMobile?.();
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                          isActive
                            ? "bg-zinc-900 text-white dark:bg-zinc-800 dark:text-zinc-100"
                            : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                        }`}
                      >
                        <span>{item.label}</span>
                        {item.badge && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-zinc-200/80 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Connect GitHub JSON Repository Form */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            GitHub JSON Sync
          </p>

          <form onSubmit={onSubmit} className="space-y-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Personal Access Token
              </label>
              <div className="relative">
                  <input
                    type={showToken ? "text" : "password"}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="github_pat_••••"
                    value={token ?? ""}
                    onChange={(e) => setToken?.(e.target.value)}
                    required
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 pr-11 font-mono text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-medium text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                  >
                    {showToken ? "Hide" : "Show"}
                  </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  Owner
                </label>
                <input
                  autoComplete="off"
                  placeholder="bone04"
                  value={owner}
                  onChange={(e) => setOwner?.(e.target.value)}
                  required
                  className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  Repo
                </label>
                <input
                  autoComplete="off"
                  placeholder="octokit-json"
                  value={repo}
                  onChange={(e) => setRepo?.(e.target.value)}
                  required
                  className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                File Path
              </label>
              <input
                autoComplete="off"
                spellCheck={false}
                placeholder="data/database.json"
                value={path}
                onChange={(e) => setPath?.(e.target.value)}
                required
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Branch (Optional)
              </label>
              <input
                autoComplete="off"
                spellCheck={false}
                placeholder="main"
                value={branch}
                onChange={(e) => setBranch?.(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <button
              type="submit"
              disabled={!targetReady || busy}
              className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              {busy ? "Loading..." : "Load JSON from GitHub ↗"}
            </button>
          </form>
        </div>
      </div>

      {/* User Footer */}
      <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-zinc-200 p-2.5 dark:border-zinc-800">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
          {userInitials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold">{userName}</p>
          <p className="truncate text-[11px] text-zinc-500">{userRole}</p>
        </div>
      </div>
    </div>
  );
}
