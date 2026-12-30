import { useState } from "react";
import { Building2, ChevronDown, ChevronRight, Database, House, Menu, PanelLeftClose, Settings } from "lucide-react";
import { useAppDispatch } from "../../app/hooks";
import { setMobileMenuOpen, toggleSidebar } from "../../app/store";
import { inventorySections } from "../../features/masters/pages/InventoryMasterPage";

const accountingSections = ["Ledger Group Master", "Account Ledger", "Supplier", "Customer"];
const otherMasterSections = ["Branch / Godown", "Payroll Master", "Currency Master"];

interface TopbarProps { activePage: string; onNavigate: (page: string) => void; }
export default function Topbar({ activePage, onNavigate }: TopbarProps) {
  const dispatch = useAppDispatch();
  const [masterOpen, setMasterOpen] = useState(false);
  const [masterGroup, setMasterGroup] = useState<"Accounting Master" | "Inventory Master">("Inventory Master");
  const masterActive = accountingSections.includes(activePage) || inventorySections.includes(activePage) || otherMasterSections.includes(activePage);
  const navigate = (page: string) => {
    onNavigate(page);
    setMasterOpen(false);
  };

  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 lg:hidden" onClick={() => dispatch(setMobileMenuOpen(true))} aria-label="Open menu"><Menu size={20} /></button>
      <button className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 lg:grid" onClick={() => dispatch(toggleSidebar())} aria-label="Toggle sidebar"><PanelLeftClose size={19} /></button>
      <div className="hidden h-8 w-px bg-slate-200 lg:block" />
      <nav aria-label="Main navigation" className="hidden items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-50 p-1 sm:flex">
        <button
          onClick={() => navigate("Dashboard")}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${activePage === "Dashboard" || activePage === "Home" ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70" : "text-slate-500 hover:bg-white/70 hover:text-slate-800"}`}
        >
          <House size={15} className={activePage === "Dashboard" || activePage === "Home" ? "text-teal-700" : ""} />
          Home
        </button>
        <button
          onClick={() => navigate("Company")}
          className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${activePage === "Company" ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70" : "text-slate-500 hover:bg-white/70 hover:text-slate-800"}`}
        >
          <Building2 size={15} className={activePage === "Company" ? "text-teal-700" : ""} />
          Company
        </button>
        <div className="relative">
          <button
            onClick={() => {
              if (!masterOpen) {
                setMasterGroup(accountingSections.includes(activePage) ? "Accounting Master" : "Inventory Master");
              }
              setMasterOpen((open) => !open);
            }}
            aria-expanded={masterOpen}
            aria-haspopup="true"
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${masterActive || masterOpen ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/70" : "text-slate-500 hover:bg-white/70 hover:text-slate-800"}`}
          >
            <Database size={15} className={masterActive || masterOpen ? "text-teal-700" : ""} />
            Master
            <ChevronDown size={13} className={`transition-transform ${masterOpen ? "rotate-180" : ""}`} />
          </button>
          {masterOpen && (
            <div className="absolute left-0 top-full z-30 mt-3 grid w-[min(500px,calc(100vw-2rem))] grid-cols-[1fr_1.1fr] gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_18px_50px_-20px_rgba(15,23,42,0.35)]">
              <section className="rounded-xl bg-slate-50/80 p-2" aria-label="Master categories">
                <p className="px-2 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Master data</p>
                {(["Accounting Master", "Inventory Master"] as const).map((group) => {
                  const groupActive = group === "Accounting Master"
                    ? accountingSections.includes(activePage)
                    : inventorySections.includes(activePage);
                  return (
                    <button
                      key={group}
                      onClick={() => setMasterGroup(group)}
                      aria-expanded={masterGroup === group}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${masterGroup === group ? "bg-white text-teal-800 shadow-sm ring-1 ring-slate-200/70" : groupActive ? "text-teal-800" : "text-slate-600 hover:bg-white hover:text-slate-900"}`}
                    >
                      {group}<ChevronRight size={14} className={masterGroup === group ? "text-teal-700" : "text-slate-400"} />
                    </button>
                  );
                })}
                <div className="my-2 border-t border-slate-200/80" />
                {otherMasterSections.map((item) => (
                  <button key={item} onClick={() => navigate(item)} className={`block w-full rounded-lg px-3 py-2.5 text-left text-xs transition ${activePage === item ? "bg-teal-50 font-semibold text-teal-800" : "text-slate-600 hover:bg-white hover:text-slate-900"}`}>{item}</button>
                ))}
              </section>
              <section className="rounded-xl bg-slate-50/80 p-2" aria-label={`${masterGroup} pages`}>
                <p className="px-2 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{masterGroup}</p>
                {(masterGroup === "Accounting Master" ? accountingSections : inventorySections).map((item) => (
                  <button key={item} onClick={() => navigate(item)} className={`block w-full rounded-lg px-3 py-2.5 text-left text-xs transition ${activePage === item ? "bg-teal-50 font-semibold text-teal-800" : "text-slate-600 hover:bg-white hover:text-slate-900"}`}>{item}</button>
                ))}
              </section>
            </div>
          )}
        </div>
      </nav>
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {/* <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 md:flex"><Search size={15} className="text-slate-400" /><input aria-label="Search" placeholder="Search anything..." className="w-32 bg-transparent text-xs outline-none placeholder:text-slate-400" /></div> */}
        {/* <button aria-label="Notifications" className="relative grid h-9 w-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"><Bell size={19} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white" /></button> */}
        <button aria-label="Settings" className="hidden h-9 w-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 sm:grid"><Settings size={19} /></button>
        <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-teal-300 to-blue-500 text-xs font-bold text-white">JA</div>
          <div className="hidden sm:block"><p className="text-xs font-semibold text-slate-800">User</p><p className="text-[10px] text-slate-500">Administrator</p></div>
          <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
        </div>
      </div>
    </header>
  );
}
