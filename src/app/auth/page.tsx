import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AuthClient } from "@/features/auth/components/AuthClient";

export const metadata: Metadata = {
  title: "Akun & Sinkronisasi Cloud",
  description:
    "Masuk opsional untuk menyimpan riwayat tryout CPNS ke cloud dan ikut dalam papan peringkat nasional.",
};

export default function AuthPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8fafc]">
      <Navbar />
      <div className="flex-1">
        <AuthClient />
      </div>
      <Footer />
    </div>
  );
}
