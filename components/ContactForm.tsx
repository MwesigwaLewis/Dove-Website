"use client";

import { useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";
import toast from "react-hot-toast";

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const prefill = sessionStorage.getItem("dove-enquiry-details");
    const name = sessionStorage.getItem("dove-enquiry-name");
    const contact = sessionStorage.getItem("dove-enquiry-contact");
    const email = sessionStorage.getItem("dove-enquiry-email");
    if (!prefill && !name && !contact && !email) return;
    sessionStorage.removeItem("dove-enquiry-details");
    sessionStorage.removeItem("dove-enquiry-name");
    sessionStorage.removeItem("dove-enquiry-contact");
    sessionStorage.removeItem("dove-enquiry-email");
    setFormData((current) => {
      return {
        ...current,
        name: current.name || name || "",
        phone: current.phone || contact || "",
        email: current.email || email || "",
        message: current.message.trim() ? current.message : prefill || "",
      };
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Message sent. We will get back to you soon.");
        setFormData({ name: "", email: "", phone: "", message: "" });
      } else {
        toast.error(data.error || "Failed to send message.");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fieldClass =
    "w-full border border-dove-green/20 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-dove-green focus:ring-2 focus:ring-dove-cyan/25";

  return (
    <div id="enquiry-form" className="border border-dove-green/15 bg-dove-surface p-6 sm:p-8 lg:p-10">
      <div className="mb-8">
        <p className="eyebrow">Send a message</p>
        <h3 className="mt-3 font-display text-3xl text-dove-green">Tell us what you need.</h3>
        <p className="mt-2 text-sm leading-6 text-dove-muted">
          Event date, guest needs, accommodation — whatever helps us reply usefully.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-dove-green">Full name *</span>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={fieldClass}
              placeholder="Your name"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-dove-green">Email *</span>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={fieldClass}
              placeholder="you@example.com"
            />
          </label>
        </div>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-dove-green">Phone number</span>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className={fieldClass}
            placeholder="0761 299 733"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-dove-green">How can we help? *</span>
          <textarea
            required
            rows={6}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className={`${fieldClass} resize-none`}
            placeholder="Tell us about your event or accommodation needs..."
          />
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Sending...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" /> Send enquiry
            </>
          )}
        </button>
      </form>
    </div>
  );
}
