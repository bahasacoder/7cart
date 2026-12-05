import { MessageCircle } from "lucide-react";

interface WhatsAppButtonProps {
  phoneNumber: string;
  message?: string;
  label?: string;
  className?: string;
}

function formatWhatsAppNumber(raw: string): string {
  // Remove spaces, dashes, plus signs, and parentheses
  const digits = raw.replace(/\D/g, "");
  // Convert Indonesian local format (0812...) to international format (62812...)
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export default function WhatsAppButton({
  phoneNumber = "081268052229",
  message = "Halo Pasar Bone, saya ingin bertanya mengenai produk/pesanan.",
  label = "Hubungi via WhatsApp",
  className = "",
}: WhatsAppButtonProps) {
  const formattedNumber = formatWhatsAppNumber(phoneNumber);
  const encodedMessage = encodeURIComponent(message);
  const whatsappLink = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;

  return (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] active:scale-[0.99] text-white font-semibold shadow-sm transition-all ${className}`}
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span>{label}</span>
    </a>
  );
}
