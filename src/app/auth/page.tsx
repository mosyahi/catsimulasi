import { Navbar } from "@/components/Navbar";
import { AuthClient } from "@/features/auth/components/AuthClient";

export default function AuthPage() {
  return (
    <>
      <Navbar />
      <AuthClient />
    </>
  );
}
