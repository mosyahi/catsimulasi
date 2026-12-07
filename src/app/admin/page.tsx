import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AdminClient } from "@/features/admin-bank/components/AdminClient";

export const metadata: Metadata = {
  title: "Panel Admin Bank Soal",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1">
        <AdminClient />
      </div>
      <Footer />
    </div>
  );
}
