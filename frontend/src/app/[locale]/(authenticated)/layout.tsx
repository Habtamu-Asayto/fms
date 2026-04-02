"use client";

import { AppShell } from "@/presentation/components/layout";
import { useSession } from "next-auth/react";
import { redirect, useParams } from "next/navigation";
import en from "@/messages/en.json";
import am from "@/messages/am.json";

type Locale = "en" | "am";

const messages = { en, am };

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status } = useSession();
  const params = useParams();

  const rawLocale = Array.isArray(params.locale)
    ? params.locale[0]
    : params.locale;

  const locale: Locale = rawLocale === "am" ? "am" : "en";

  if (status === "loading") return <div>Loading...</div>;
  if (status === "unauthenticated") redirect(`/${locale}/login`);

  return <AppShell>{children}</AppShell>;
}
