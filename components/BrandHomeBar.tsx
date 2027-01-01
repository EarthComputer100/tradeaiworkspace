"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function BrandHomeBar() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <div className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#050912]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-2 sm:px-6">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 focus:outline-none"
          aria-label="Go to TradeaiWorkSpace home page"
        >
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-400 via-cyan-400 to-indigo-500 p-[1px] shadow-md shadow-cyan-500/20 transition-transform group-hover:scale-105">
            <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#060b14] text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300">
              TW
            </div>
          </div>
          <span className="text-base font-bold tracking-tight text-white">
            Trade<span className="text-cyan-400">ai</span>WorkSpace
          </span>
        </Link>
      </div>
    </div>
  );
}