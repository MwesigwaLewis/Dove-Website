import type { Metadata } from "next";
import { Fraunces, Karla } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { LANDMARK, LOCATION, SITE_NAME, SITE_URL } from "@/lib/constants";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const karla = Karla({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: "/Logo/dove-icon.png",
    shortcut: "/Logo/dove-icon.png",
    apple: "/Logo/dove-icon.png",
  },
  title: {
    default: `${SITE_NAME} | Gayaza–Bulamu, Wakiso`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Dove Lawns & Accommodation Ltd. — event lawns and comfortable self-contained accommodation in Gayaza–Bulamu, Wakiso, near St Luke Bulamu Church of Uganda.",
  keywords: [
    "Dove Lawns",
    "Dove Lawns and Accommodation",
    "lawns in Gayaza",
    "event venue Gayaza",
    "wedding reception venue Wakiso",
    "accommodation Gayaza",
    "self contained rooms Gayaza",
    "Bulamu event venue",
    "Wakiso accommodation",
  ],
  openGraph: {
    title: SITE_NAME,
    description: `Event lawns and comfortable self-contained accommodation in ${LOCATION}. ${LANDMARK}.`,
    type: "website",
    siteName: SITE_NAME,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${karla.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Toaster position="top-right" toastOptions={{ duration: 4500 }} />
      </body>
    </html>
  );
}
