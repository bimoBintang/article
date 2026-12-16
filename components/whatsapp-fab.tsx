const WHATSAPP_NUMBER = (() => {
  const digits = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") ?? "";
  return digits === "6281234567890" ? "" : digits;
})();

const HREF = WHATSAPP_NUMBER
  ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      "Halo, saya ingin konsultasi foto produk."
    )}`
  : "";

export function WhatsAppFab() {
  if (!HREF) return null;

  return (
    <a
      href={HREF}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi via WhatsApp"
      className="fixed bottom-20 right-4 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_24px_-10px_rgba(0,0,0,0.45)] transition-transform hover:scale-105 hover:bg-[#1fb85a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:bottom-8 sm:right-5"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-7 w-7 fill-current"
      >
        <path d="M19.05 4.94A9.86 9.86 0 0 0 12.03 2a9.9 9.9 0 0 0-8.57 14.82L2 22l5.3-1.39A9.9 9.9 0 0 0 12.02 22h.01A9.9 9.9 0 0 0 22 12.1a9.84 9.84 0 0 0-2.95-7.16Zm-7.02 15.24h-.01a8.22 8.22 0 0 1-4.2-1.15l-.3-.18-3.15.83.84-3.07-.2-.31a8.22 8.22 0 1 1 7.02 3.88Zm4.5-6.16c-.25-.12-1.47-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23a7.5 7.5 0 0 1-1.38-1.72c-.14-.25-.02-.38.1-.5.12-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.41-.56-.42h-.48c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.55.13.16 1.73 2.64 4.2 3.71.59.25 1.05.4 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.28Z" />
      </svg>
    </a>
  );
}
