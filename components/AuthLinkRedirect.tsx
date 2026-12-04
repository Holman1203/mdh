"use client";

import { useEffect } from "react";

/**
 * Safety net for email links from Supabase (sign-up confirmation, password reset).
 * If a link lands on any page outside /learn/ (for example the home page, when Supabase falls back to the Site URL),
 * forward it to the right Learn page, keeping the login details in the # part of the address.
 */
export default function AuthLinkRedirect() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || !(hash.includes("access_token=") || hash.includes("error_description="))) return;
    if (window.location.pathname.startsWith("/learn/")) return;
    const type = new URLSearchParams(hash.slice(1)).get("type");
    const target = type === "recovery" ? "/learn/reset-password/" : "/learn/welcome/";
    window.location.replace(target + hash);
  }, []);
  return null;
}
