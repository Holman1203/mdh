import type { Metadata } from "next";
import WelcomeView from "@/components/learn/WelcomeView";

export const metadata: Metadata = {
  title: "Complete your registration | Mamrex Learn",
  robots: { index: false, follow: false },
};

export default function WelcomePage() {
  return <WelcomeView />;
}
