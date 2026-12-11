import InvoiceDetailClient from "./InvoiceDetailClient";

// Wajib ada jika next.config menggunakan output: "export"
export async function generateStaticParams() {
  // Jika daftar nomor invoice tidak diketahui saat build (karena dari Redux/client-side),
  // kembalikan array kosong atau daftar dummy/placeholder.
  return [{ invoiceNumber: "placeholder" }];
}

export default function InvoiceDetailPage() {
  return <InvoiceDetailClient />;
}
