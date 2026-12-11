export const revalidate = 300;

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnnouncementBar from "@/components/AnnouncementBar";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getContent } from "@/lib/contentStore";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();

  return (
    <div className="min-h-screen bg-white">
      <AnnouncementBar text={content.announcements || ""} />
      <Navbar />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
