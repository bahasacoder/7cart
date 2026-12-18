"use client";

import { useEffect, useRef } from "react";

type TopHeaderProps = {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMobile: () => void;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  onNewOrder?: () => void;
};

export default function TopHeader({
  darkMode,
  onToggleDarkMode,
  onOpenMobile,
  searchQuery = "",
  onSearchChange,
  onNewOrder,
}: TopHeaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Enable Cmd+K / Ctrl+K shortcut to focus search
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === inputRef.current) {
        if (searchQuery) {
          onSearchChange?.("");
        } else {
          inputRef.current?.blur();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchQuery, onSearchChange]);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-200 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-zinc-800 dark:bg-zinc-950/85">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-100 lg:hidden dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          ☰
        </button>

        {/* Responsive Search Input (Visible on Mobile & Desktop) */}
        <div className="relative w-full max-w-xs sm:max-w-sm md:max-w-md">
          {/* Search Icon */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>

          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Cari produk, order, invoice..."
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-1.5 pl-9 pr-14 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400 dark:focus:bg-zinc-900 dark:focus:ring-emerald-400/20"
          />

          {/* Clear Button or ⌘K Badge */}
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange?.("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              ✕
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-400 sm:inline-block dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              ⌘K
            </kbd>
          )}
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label="Toggle theme"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-xs text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
        >
          {darkMode ? "☀" : "☾"}
        </button>
        <button
          type="button"
          onClick={onNewOrder}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          + New Order
        </button>
      </div>
    </header>
  );
}
