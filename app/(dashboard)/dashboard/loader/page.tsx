"use client";

import React, { useState, useRef } from "react";
import {
  FileJson,
  Upload,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Download,
  Trash2,
  Table as TableIcon,
  Code2,
} from "lucide-react";

export default function JsonLoaderPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string>("");
  const [parsedData, setParsedData] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "raw">("table");
  const [copied, setCopied] = useState(false);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  const processJsonContent = (text: string, name = "data.json", size = "") => {
    setRawText(text);
    setFileName(name);
    if (size) setFileSize(size);

    try {
      const parsed = JSON.parse(text);
      setParsedData(parsed);
      setError(null);
    } catch (err) {
      setParsedData(null);
      setError(
        err instanceof Error
          ? `Format JSON tidak valid: ${err.message}`
          : "Gagal mem-parsing file JSON."
      );
    }
  };

  const handleFileChange = (file?: File) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      setError("Harap pilih file dengan ekstensi .json");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === "string") {
        processJsonContent(content, file.name, formatBytes(file.size));
      }
    };
    reader.onerror = () => {
      setError("Gagal membaca file dari perangkat.");
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileChange(file);
  };

  const handleCopyJson = async () => {
    if (!parsedData) return;
    await navigator.clipboard.writeText(JSON.stringify(parsedData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    if (!parsedData) return;
    const formatted = JSON.stringify(parsedData, null, 2);
    const blob = new Blob([formatted], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName || "formatted.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFileName(null);
    setFileSize(null);
    setRawText("");
    setParsedData(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Detect array data (either root array or object with first array property like { categories: [...] })
  const extractArrayRecords = (): {
    keyLabel: string | null;
    items: Record<string, unknown>[];
  } | null => {
    if (Array.isArray(parsedData)) {
      const objects = parsedData.filter(
        (item): item is Record<string, unknown> =>
          typeof item === "object" && item !== null && !Array.isArray(item)
      );
      return objects.length > 0 ? { keyLabel: null, items: objects } : null;
    }

    if (typeof parsedData === "object" && parsedData !== null) {
      for (const [key, val] of Object.entries(parsedData)) {
        if (Array.isArray(val) && val.length > 0) {
          const objects = val.filter(
            (item): item is Record<string, unknown> =>
              typeof item === "object" && item !== null && !Array.isArray(item)
          );
          if (objects.length > 0) {
            return { keyLabel: key, items: objects };
          }
        }
      }
    }

    return null;
  };

  const arrayPreview = parsedData ? extractArrayRecords() : null;
  const tableColumns =
    arrayPreview && arrayPreview.items.length > 0
      ? Array.from(
          new Set(arrayPreview.items.flatMap((item) => Object.keys(item)))
        )
      : [];

  return (
    <main className="min-h-screen bg-zinc-50 py-8 px-4 sm:px-6 lg:px-8 dark:bg-zinc-950">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider mb-1">
              <FileJson className="w-4 h-4" />
              <span>JSON File Loader</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              Muat & Pratinjau File JSON
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
              Unggah file <code className="font-mono text-xs">.json</code> lokal
              (seperti <code className="font-mono text-xs">categories.json</code>{" "}
              atau <code className="font-mono text-xs">database.json</code>) untuk
              validasi dan pratinjau data.
            </p>
          </div>

          {parsedData !== null && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy JSON</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-100 transition dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-950/70"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        {/* Drag & Drop Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
            isDragging
              ? "border-emerald-500 bg-emerald-50/60 dark:border-emerald-400 dark:bg-emerald-950/20"
              : "border-zinc-300 bg-white hover:border-emerald-500/60 hover:bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-emerald-400/50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
            className="hidden"
          />

          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
            <Upload className="w-5 h-5" />
          </div>

          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Klik untuk memilih file <span className="font-mono">.json</span> atau
            seret ke area ini
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Mendukung format array objek maupun objek bersarang (mis.{" "}
            <code className="font-mono">{`{ "categories": [...] }`}</code>)
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Loaded File Summary & Preview */}
        {parsedData !== null && (
          <div className="space-y-4">
            {/* File Status Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/80">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                  {fileName}
                </span>
                {fileSize && (
                  <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {fileSize}
                  </span>
                )}
                {arrayPreview && (
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800">
                    {arrayPreview.items.length} item
                    {arrayPreview.keyLabel ? ` (${arrayPreview.keyLabel})` : ""}
                  </span>
                )}
              </div>

              {/* View Mode Switcher */}
              <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  disabled={!arrayPreview}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition disabled:opacity-40 ${
                    viewMode === "table" && arrayPreview
                      ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  <TableIcon className="w-3.5 h-3.5" />
                  <span>Tabel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("raw")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition ${
                    viewMode === "raw" || !arrayPreview
                      ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>JSON Raw</span>
                </button>
              </div>
            </div>

            {/* Data Table Preview */}
            {viewMode === "table" && arrayPreview ? (
              <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900/80">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-500 uppercase tracking-wider text-[11px] dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                        <th className="py-3 px-4 font-semibold w-12">#</th>
                        {tableColumns.map((col) => (
                          <th key={col} className="py-3 px-4 font-semibold">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                      {arrayPreview.items.map((row, idx) => (
                        <tr
                          key={idx}
                          className="hover:bg-zinc-50/80 transition dark:hover:bg-zinc-800/40"
                        >
                          <td className="py-3 px-4 font-mono text-zinc-400">
                            {idx + 1}
                          </td>
                          {tableColumns.map((col) => {
                            const cellValue = row[col];
                            const isImageUrl =
                              typeof cellValue === "string" &&
                              /^https?:\/\/.+\.(png|jpg|jpeg|webp|svg|gif)(\?.*)?$/i.test(
                                cellValue
                              );

                            return (
                              <td
                                key={col}
                                className="py-3 px-4 text-zinc-700 dark:text-zinc-300 max-w-xs"
                              >
                                {isImageUrl ? (
                                  <div className="h-10 w-24 rounded-lg border border-zinc-200 bg-white p-1 flex items-center justify-center overflow-hidden dark:border-zinc-700">
                                    <img
                                      src={cellValue}
                                      alt={String(row.name || col)}
                                      className="h-full w-full object-contain"
                                      loading="lazy"
                                    />
                                  </div>
                                ) : typeof cellValue === "object" &&
                                  cellValue !== null ? (
                                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                    {JSON.stringify(cellValue)}
                                  </code>
                                ) : (
                                  <span className="line-clamp-2">
                                    {String(cellValue ?? "-")}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Editable / Formatted Raw JSON View */
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
                <textarea
                  rows={18}
                  value={rawText}
                  onChange={(e) =>
                    processJsonContent(
                      e.target.value,
                      fileName || "edited.json"
                    )
                  }
                  spellCheck={false}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-xs text-zinc-900 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-emerald-400 dark:focus:bg-zinc-900 dark:focus:ring-emerald-400/20"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

