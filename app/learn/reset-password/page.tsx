import type { Metadata } from "next";
import ResetPasswordView from "@/components/learn/ResetPasswordView";

export const metadata: Metadata = {
  title: "Choose a new password | Mamrex Learn",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return <ResetPasswordView />;
}
