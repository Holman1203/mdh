import type { Metadata } from "next";
import VerifyView from "@/components/learn/VerifyView";

export const metadata: Metadata = {
  title: "Verify a certificate | Mamrex Learn",
  description: "Check that a Mamrex Learn certificate is genuine using its certificate number or QR code.",
  alternates: { canonical: "/learn/verify/" },
};

export default function VerifyPage() {
  return <VerifyView />;
}
