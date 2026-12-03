import type { Metadata } from "next";
import ForgotPasswordView from "@/components/learn/ForgotPasswordView";

export const metadata: Metadata = {
  title: "Forgot password | Mamrex Learn",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordView />;
}
