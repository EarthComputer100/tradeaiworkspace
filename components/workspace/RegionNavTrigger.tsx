"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { RegionalSelectorModal } from "@/components/workspace/RegionalSelectorModal";

export function RegionNavTrigger() {
 const [open, setOpen] = useState(false);
 const pathname = usePathname();
 const isUs = pathname?.startsWith("/us");

 return (
 <>
 <button
 type="button"
 onClick={() => setOpen(true)}
 className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
 >
 <span aria-hidden="true">🌐</span>
 <span>{isUs ? "US Preview" : "Global Preview"}</span>
 <span aria-hidden="true" className="text-[10px] text-slate-400">▾</span>
 </button>

 <RegionalSelectorModal isOpen={open} onClose={() => setOpen(false)} />
 </>
 );
}

export default RegionNavTrigger;
