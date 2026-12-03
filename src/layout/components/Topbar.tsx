import { Bell, ChevronDown, Menu, PanelLeftClose, Search, Settings, Sparkles } from "lucide-react";
import { useAppDispatch } from "../../app/hooks";
import { setMobileMenuOpen, toggleSidebar } from "../../app/store";

interface TopbarProps { activePage: string; }
export default function Topbar({ activePage }: TopbarProps) {
  const dispatch = useAppDispatch();
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => dispatch(setMobileMenuOpen(true))} aria-label="Open menu"><Menu size={20} /></button>
      <button className="hidden h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:grid" onClick={() => dispatch(toggleSidebar())} aria-label="Toggle sidebar"><PanelLeftClose size={19} /></button>
      <div className="hidden h-8 w-px bg-slate-200 lg:block" />
      <nav className="hidden items-center gap-1 xl:flex">
        {["Home", "Company", "Reports", "Tasks", "User Management", "Transfer Request", "Support", "Tools", "Master"].map((item) => (
          <button key={item} className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium transition ${activePage === item ? "bg-teal-50 text-teal-800" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
            {item}{["Reports", "Tasks", "Support", "Tools", "Master"].includes(item) && <ChevronDown size={13} />}
          </button>
        ))}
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
