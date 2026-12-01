import {
  WHATSAPP_NUMBER_DISPLAY,
  WhatsAppIcon,
  buildWhatsAppUrl,
} from "@/components/brand/SocialIcons";

export function WhatsAppFloatingButton() {
  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ShopVanta on WhatsApp (${WHATSAPP_NUMBER_DISPLAY})`}
      title={`Chat on WhatsApp: ${WHATSAPP_NUMBER_DISPLAY}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/20 hover:bg-[#1ebe5d] hover:scale-105 transition-all"
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
