import { Mail, Phone, MapPinHouse } from "lucide-react";
import ResponsiveIframe from "./responsive-iframe";
import SendEmailForm from "./send-email-form";
import WhatsAppButton from "./whatsapp-button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const faqList: FaqItem[] = [
  {
    id: "pengembalian",
    question: "Bagaimana Cara Pengembalian Barang?",
    answer:
      "Barang yang sudah dikirim dapat dikembalikan dengan pengembalian dana dipotong ongkos kirim dan biaya administrasi 5% dari harga barang, setelah melalui proses pemeriksaan keutuhan barang.",
  },
  {
    id: "masa-aktif",
    question: "Berapa lama masa aktif pesanan?",
    answer:
      "Barang yang sudah di-checkout akan kami tunggu bukti transfernya selama 1x6 jam. Jika tidak ada konfirmasi transfer, pesanan akan otomatis dibatalkan dan silakan buat pesanan baru kembali.",
  },
];

// Stable reference prevents Base UI Accordion defaultValue warning
const DEFAULT_OPEN_FAQ = ["pengembalian"];

export default function ContactUs() {
  return (
    <div className="w-full min-h-screen bg-background">
      <div className="w-full max-w-6xl mx-auto px-4 py-8 md:p-12 space-y-12">
        {/* Header Banner */}
        <header className="w-full flex flex-col items-center justify-center py-12 px-6 text-center bg-stone-100 rounded-2xl">
          <h1 className="font-bold text-3xl md:text-5xl text-slate-900">
            Hubungi Kami
          </h1>
          <p className="mt-3 text-base md:text-lg text-slate-600 max-w-xl">
            Punya pertanyaan seputar pesanan atau produk Pasar Bone? Tim kami
            siap membantu Anda.
          </p>
        </header>

        {/* Contact Info Cards */}
        <section
          aria-label="Informasi Kontak"
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {/* Email Card */}
          <a
            href="mailto:officialpasarbone@gmail.com"
            className="flex flex-col items-center justify-center text-center p-6 border border-stone-200 bg-white shadow-sm hover:shadow-md transition-shadow rounded-xl space-y-3"
          >
            <div className="p-3.5 rounded-full bg-lime-900/10 text-lime-900">
              <Mail className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Email Address</h2>
            <p className="text-base text-slate-600 break-all">
              officialpasarbone@gmail.com
            </p>
          </a>

          {/* Phone & Direct WhatsApp Card */}
          <div className="flex flex-col items-center justify-center text-center p-6 border border-stone-200 bg-white shadow-sm hover:shadow-md transition-shadow rounded-xl space-y-3">
            <div className="p-3.5 rounded-full bg-lime-900/10 text-lime-900">
              <Phone className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Contact Number</h2>
            <a
              href="tel:+6281268052229"
              className="text-base text-slate-600 hover:text-lime-900 transition-colors"
            >
              0812 6805 2229
            </a>
            <WhatsAppButton
              phoneNumber="0812 6805 2229"
              message="Halo Pasar Bone, saya ingin bertanya mengenai produk/pesanan."
              label="Chat WhatsApp"
              className="mt-1 text-sm px-4 py-2"
            />
          </div>

          {/* Address Card */}
          <div className="flex flex-col items-center justify-center text-center p-6 border border-stone-200 bg-white shadow-sm rounded-xl space-y-3">
            <div className="p-3.5 rounded-full bg-lime-900/10 text-lime-900">
              <MapPinHouse className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Alamat</h2>
            <p className="text-base text-slate-600">
              Desa Pattiro Bajo, Kec. Sibulue, Kab. Bone
            </p>
          </div>
        </section>

        {/* FAQ & Quick WhatsApp Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* FAQ Column */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-sm space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">
              Pertanyaan Umum (FAQ)
            </h2>
            <Accordion defaultValue={DEFAULT_OPEN_FAQ} className="w-full">
              {faqList.map((faq) => (
                <AccordionItem key={faq.id} value={faq.id}>
                  <AccordionTrigger className="text-left text-base font-semibold text-lime-900 hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-slate-600 leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Direct WhatsApp / Fast Response Card */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-sm space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">
              Butuh Respon Cepat?
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Untuk konfirmasi bukti transfer pesanan (maksimal 1x6 jam setelah
              checkout) atau cek ketersediaan stok harian di Pasar Bone, hubungi
              admin kami langsung melalui WhatsApp.
            </p>
            <div className="pt-2">
              <WhatsAppButton
                phoneNumber="0812 6805 2229"
                message="Halo Admin Pasar Bone, saya ingin konfirmasi pesanan / menanyakan stok."
                label="Kirim Pesan WhatsApp Sekarang"
                className="w-full sm:w-auto"
              />
            </div>
          </div>
        </section>

        {/* Full-Width Send Email Section */}
        <SendEmailForm />

        {/* Google Map Section */}
        <section aria-label="Lokasi Peta" className="space-y-3">
          <div className="flex items-start sm:items-center gap-2 text-sm md:text-base text-slate-700 bg-stone-100 p-4 rounded-xl">
            <MapPinHouse className="w-5 h-5 text-lime-900 shrink-0 mt-0.5 sm:mt-0" />
            <p>
              <strong>Catatan Lokasi:</strong> Desa Pattiro Bajo sebelum
              perbatasan dengan Desa Pakkasalo, Kecamatan Sibulue, Kabupaten
              Bone.
            </p>
          </div>

          <div className="w-full overflow-hidden rounded-xl border border-stone-200 shadow-sm bg-white p-2">
            <ResponsiveIframe
				src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d6687.798316734606!2d120.3739514799087!3d-4.667188210898907!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dbdc29e66f47ced%3A0xaead4b7c63eeabc!2sPattiro%20Bajo%2C%20Kec.%20Sibulue%2C%20Kabupaten%20Bone%2C%20Sulawesi%20Selatan!5e0!3m2!1sid!2sid!4v1762937584131!5m2!1sid!2sid"
              	title="Lokasi Pasar Bone - Desa Pattiro Bajo"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
