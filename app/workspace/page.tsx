import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Dashboard from "./Dashboard";

export const metadata = { title: "Dashboard · TradeAI Workspace" };

export default async function WorkspaceIndexPage() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");

  const [library, wallet, guard] = await Promise.all([
    db.from("strategies").select("id,robot_name,version,updated_at,validation_state")
      .eq("user_id", user.id).order("updated_at", { ascending: false }),
    db.from("credit_wallets").select("subscription_tier").eq("user_id", user.id).maybeSingle(),
    db.from("workspace_guardrails").select("risk_percent,drawdown_alert_pct")
      .eq("user_id", user.id).maybeSingle(),
  ]);
  return <Dashboard email={user.email ?? "My account"}
    tier={wallet.error ? null : wallet.data?.subscription_tier ?? "free"}
    rows={library.error ? null : library.data ?? []}
    guard={guard.error ? null : guard.data ?? { risk_percent: 1, drawdown_alert_pct: 5 }}
    defaults={!guard.data} />;
}
