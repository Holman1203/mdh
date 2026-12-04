import type { Metadata } from "next";
import ProfileView from "@/components/learn/ProfileView";

export const metadata: Metadata = {
  title: "My profile | Mamrex Learn",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return <ProfileView />;
}
