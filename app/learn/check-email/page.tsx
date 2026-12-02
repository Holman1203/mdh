import type { Metadata } from "next";
import CheckEmailView from "@/components/learn/CheckEmailView";

export const metadata: Metadata = {
  title: "Check your email | Mamrex Learn",
  robots: { index: false, follow: false },
};

export default function CheckEmailPage() {
  return <CheckEmailView />;
}
