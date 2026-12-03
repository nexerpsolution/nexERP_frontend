import type { ReactNode } from "react";

export default function SummaryCard({ title, value, icon, accent }: { title: string; value: string; icon: ReactNode; accent: string }) {
  return <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.035)]"><div className="flex items-center justify-between"><p className="text-xs font-medium text-slate-500">{title}</p><span className={`grid h-8 w-8 place-items-center rounded-lg ${accent}`}>{icon}</span></div><p className="mt-3 text-xl font-bold tracking-tight text-slate-900">{value}</p><p className="mt-2 text-[11px] text-slate-400">For selected reporting period</p></article>;
}
