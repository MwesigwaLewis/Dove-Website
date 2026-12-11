import { WHATSAPP_NUMBER } from "@/lib/constants";

export default function WhatsAppButton() {
  const message = encodeURIComponent(
    "Hello Dove Lawns & Accommodation, I would like to make an enquiry."
  );

  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Dove Lawns & Accommodation on WhatsApp"
      className="fixed bottom-5 right-5 z-[60] flex h-12 w-12 items-center justify-center rounded-md bg-[#25D366] text-white shadow-lg transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-[#25D366]/40 sm:bottom-7 sm:right-7 sm:h-14 sm:w-14"
    >
      <svg viewBox="0 0 32 32" className="h-6 w-6 fill-current sm:h-7 sm:w-7" aria-hidden="true">
        <path d="M19.11 17.21c-.27-.14-1.59-.78-1.84-.87-.25-.09-.43-.14-.61.14-.18.27-.7.87-.86 1.05-.16.18-.32.2-.59.07-.27-.14-1.13-.42-2.15-1.34-.79-.7-1.32-1.57-1.47-1.84-.15-.27-.02-.42.11-.56.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.84-2.01-.22-.53-.45-.46-.61-.47h-.52c-.18 0-.48.07-.73.34-.25.27-.95.93-.95 2.27 0 1.34.98 2.63 1.11 2.81.14.18 1.93 2.95 4.68 4.14.65.28 1.16.45 1.55.58.65.21 1.24.18 1.71.11.52-.08 1.59-.65 1.81-1.28.23-.63.23-1.17.16-1.28-.07-.11-.25-.18-.52-.32ZM16.03 5.33c-5.89 0-10.67 4.79-10.67 10.67 0 1.88.49 3.72 1.43 5.33L5.28 26.67l5.49-1.44a10.61 10.61 0 0 0 5.26 1.39h.01c5.88 0 10.67-4.79 10.67-10.67S21.91 5.33 16.03 5.33Zm0 19.35h-.01c-1.68 0-3.32-.45-4.75-1.3l-.34-.2-3.26.86.87-3.18-.22-.33a8.67 8.67 0 1 1 7.71 4.15Z" />
      </svg>
    </a>
  );
}
