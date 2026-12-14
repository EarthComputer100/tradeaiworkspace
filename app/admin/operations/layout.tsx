import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

const ALLOWED_ADMIN_EMAILS = new Set(
  [process.env.ADMIN_EMAIL, "rkanatip@gmail.com"]
    .filter((v): v is string => Boolean(v))
    .map((e) => e.toLowerCase().trim())
);

export default async function AdminOperationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/login?next=/admin/operations");
  }

  if (!ALLOWED_ADMIN_EMAILS.has(user.email.toLowerCase().trim())) {
    redirect("/workspace");
  }

  return <>{children}</>;
}