"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { ArrowRight, CalendarDays, Check, X } from "lucide-react";

type ShapeDayDialogProps = {
  triggerClassName?: string;
  triggerLabel: string;
  viewing?: boolean;
};

export default function ShapeDayDialog({
  triggerClassName = "",
  triggerLabel,
  viewing = false,
}: ShapeDayDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [occasion, setOccasion] = useState("Reception");
  const [guests, setGuests] = useState(120);
  const [date, setDate] = useState("");
  const [stay, setStay] = useState("Not sure");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [hasSent, setHasSent] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const occasionDetails = occasion === "Reception" ? "wedding reception" : occasion.toLowerCase();
    const request = viewing
      ? `I would like to book a viewing${date ? ` for ${date}` : ""}. Occasion: ${occasionDetails}. Accommodation: ${stay}.`
      : `I would like to enquire about a ${occasionDetails}${date ? ` on ${date}` : ""} for about ${guests} guests. Accommodation: ${stay}.`;

    if (viewing) {
      setIsSending(true);
      setSendError("");
      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            requestType: "viewing",
            name,
            email,
            phone: contact,
            message: request,
          }),
        });
        const data = await response.json() as { error?: string };
        if (!response.ok) {
          setSendError(data.error || "Couldn't send your viewing request. Please try again.");
          return;
        }
        setHasSent(true);
      } catch {
        setSendError("Couldn't send your viewing request. Please check your connection and try again.");
      } finally {
        setIsSending(false);
      }
      return;
    }

    sessionStorage.setItem("dove-enquiry-details", request);
    sessionStorage.removeItem("dove-enquiry-name");
    sessionStorage.removeItem("dove-enquiry-contact");
    sessionStorage.removeItem("dove-enquiry-email");
    router.push("/contact#enquiry-form");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setHasSent(false);
          setSendError("");
          setOpen(true);
        }}
        className={triggerClassName}
      >
        {triggerLabel}
        <ArrowRight className="h-4 w-4" />
      </button>

      {open ? createPortal(
        <div className="dialog-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-dove-ink/45 p-4 backdrop-blur-sm sm:justify-end sm:p-6" role="dialog" aria-modal="true" aria-label={viewing ? "Book a viewing" : "Shape my day"}>
          <div className="dialog-panel max-h-[80dvh] w-full max-w-[560px] overflow-y-auto rounded-[24px] bg-[#f8f5ef] px-5 py-5 shadow-2xl sm:max-h-[calc(100vh-48px)] sm:max-w-3xl sm:rounded-[28px] sm:px-10 sm:py-8">
            <div className="flex items-center justify-between border-b border-dove-green/10 pb-5">
              <div>
                <p className="eyebrow">{viewing ? "Visit Dove" : "Booking enquiry"}</p>
                <h2 className="mt-1 font-display text-3xl text-dove-green">
                  {viewing ? "Book a viewing" : "Shape my day"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setHasSent(false);
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-dove-green/15 text-dove-green transition hover:bg-dove-green hover:text-white"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {hasSent ? (
              <div className="py-12 text-center" role="status">
                <Check className="mx-auto h-10 w-10 rounded-full bg-dove-cyan/20 p-2 text-dove-green" />
                <h3 className="mt-5 font-display text-3xl text-dove-green">Viewing request sent</h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-dove-muted">
                  We&apos;ve emailed your request to our team. We&apos;ll contact you at {contact}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setHasSent(false);
                  }}
                  className="btn-primary mt-7"
                >
                  Close
                </button>
              </div>
            ) : (
            <form onSubmit={submitRequest}>
              <div className="grid grid-cols-2 gap-2 pt-7 sm:grid-cols-4">
              {["Reception", "Celebration", "Retreat", "Dinner"].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setOccasion(item)}
                  aria-pressed={occasion === item}
                  className={`rounded-full px-3 py-3 text-sm font-semibold transition ${
                    occasion === item ? "bg-dove-green text-white" : "bg-white text-dove-green ring-1 ring-dove-green/10"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {!viewing ? <div className="mt-8">
              <div className="flex items-end justify-between">
                <label htmlFor="guest-range" className="text-xs font-semibold uppercase tracking-[0.18em] text-dove-muted">
                  Guests
                </label>
                <span className="font-display text-4xl text-dove-ink">{guests}</span>
              </div>
              <input
                id="guest-range"
                type="range"
                min="20"
                max="250"
                step="10"
                value={guests}
                onChange={(event) => setGuests(Number(event.target.value))}
                className="mt-5 w-full accent-dove-green"
              />
            </div> : null}

            <label className="mt-8 block">
              <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.18em] text-dove-muted">
                {viewing ? "Preferred viewing date" : "First-choice date"}
              </span>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-dove-green" />
                <input
                  type="date"
                  required={viewing}
                  value={date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(event) => setDate(event.target.value)}
                  className="w-full rounded-none border border-dove-green/15 bg-white py-4 pl-12 pr-4 text-dove-green outline-none focus:border-dove-green"
                />
              </div>
            </label>

            {viewing ? (
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-dove-muted">Name</span>
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="w-full border border-dove-green/15 bg-white px-4 py-3 text-sm text-dove-green outline-none focus:border-dove-green"
                    placeholder="Your name"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-dove-muted">Contact number</span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    required
                    value={contact}
                    onChange={(event) => setContact(event.target.value)}
                    className="w-full border border-dove-green/15 bg-white px-4 py-3 text-sm text-dove-green outline-none focus:border-dove-green"
                    placeholder="Your phone number"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-dove-muted">Email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full border border-dove-green/15 bg-white px-4 py-3 text-sm text-dove-green outline-none focus:border-dove-green"
                    placeholder="you@example.com"
                  />
                </label>
              </div>
            ) : null}

            <div className="mt-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-dove-muted">Accommodation</p>
              <div className="grid grid-cols-3 gap-2">
                {["Rooms on site", "Day event only", "Not sure"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setStay(item)}
                    aria-pressed={stay === item}
                    className={`rounded-full px-3 py-3 text-sm font-semibold ${
                      stay === item ? "bg-dove-green text-white" : "border border-dove-green/15 bg-white text-dove-green"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-9 rounded-2xl bg-dove-green p-6 text-white sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-dove-cyan">
                {viewing ? "Your visit" : "Your enquiry"}
              </p>
              <h3 className="mt-2 font-display text-3xl">{viewing ? "A grounds tour" : `${occasion === "Reception" ? "Wedding reception" : occasion} enquiry`}</h3>
              <p className="mt-3 max-w-xl leading-7 text-white/75">
                {viewing
                  ? "Walk the lawns, see the rooms, and talk through the shape of your occasion."
                  : `${guests} guests${date ? ` · ${date}` : ""} · ${stay}. We’ll carry these details into your message so our team can help with availability and arrangements.`}
              </p>
              {sendError ? <p className="mt-4 text-sm text-red-200" role="alert">{sendError}</p> : null}
              <button
                type="submit"
                disabled={isSending}
                className="mt-6 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-dove-green disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSending ? "Sending request..." : viewing ? "Book a date" : "Continue to enquiry"} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            </form>
            )}
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
