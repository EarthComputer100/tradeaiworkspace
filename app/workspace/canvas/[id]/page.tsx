import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import CanvasWorkspaceClient from "@/components/canvas/CanvasWorkspaceClient";

async function AuthenticatedCanvasLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <CanvasWorkspaceClient strategyId={id} />;
}

export default function StrategyCanvasPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-400 flex items-center justify-center">
          Loading Strategy Canvas...
        </div>
      }
    >
      <AuthenticatedCanvasLoader params={params} />
    </Suspense>
  );
}