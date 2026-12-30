import {
  BadgeDollarSign, BookOpenCheck, Boxes, Building2, ChartNoAxesCombined, ChevronDown, ClipboardList,
  CreditCard, FileText, LayoutDashboard, Package, Receipt, Settings2, ShoppingCart,
  Truck, Users, Wallet, X,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setMobileMenuOpen } from "../../app/store";

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [{ label: "Dashboard", icon: LayoutDashboard }, { label: "Reports", icon: ChartNoAxesCombined, expandable: true }],
  },
  {
    title: "PURCHASE & SALES",
    items: [
      { label: "Sale", icon: CreditCard },
      { label: "Purchase", icon: ShoppingCart },
      { label: "Purchase Return", icon: Truck },
      { label: "Sale Order", icon: ClipboardList },
      { label: "Quotations", icon: FileText },
      { label: "Delivery Notes", icon: Package },
    ],
  },
  {
    title: "FINANCE",
    items: [
      { label: "Payment Out", icon: Wallet },
      { label: "Expenses", icon: Receipt },
      { label: "Journal", icon: FileText },
      { label: "Customer Receipts", icon: BadgeDollarSign },
      { label: "Supplier Payments", icon: CreditCard },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Inventory", icon: Boxes },
      { label: "User Management", icon: Users },
      { label: "Company", icon: Building2 },
      { label: "Ledger Group Master", icon: BookOpenCheck },
      { label: "Settings", icon: Settings2 },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  activePage: string;
  onNavigate: (page: string) => void;
}

export default function Sidebar({ collapsed, activePage, onNavigate }: SidebarProps) {
  const dispatch = useAppDispatch();
  const mobileOpen = useAppSelector((state) => state.ui.mobileMenuOpen);

  return (
    <>
      {mobileOpen && <button aria-label="Close menu overlay" className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" onClick={() => dispatch(setMobileMenuOpen(false))} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col bg-[#142b4a] text-slate-200 transition-all duration-200 lg:translate-x-0 ${collapsed ? "lg:w-[78px]" : ""} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="flex h-[72px] items-center gap-3 border-b border-white/10 px-5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-teal-400 font-black text-[#142b4a]">NEX</div>
          {!collapsed && <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-white">Prince Catering</p><p className="text-xs text-slate-400">Business Suite</p></div>}
          <button className="ml-auto lg:hidden" aria-label="Close sidebar" onClick={() => dispatch(setMobileMenuOpen(false))}><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          {menuGroups.map((group) => (
            <div className="mb-5" key={group.title}>
              {!collapsed && <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-500">{group.title}</p>}
              <div className="space-y-1">
                {group.items.map(({ label, icon: Icon, expandable }) => {
                  const active = activePage === label;
                  return (
                    <button key={label} title={collapsed ? label : undefined} onClick={() => { onNavigate(label); dispatch(setMobileMenuOpen(false)); }}
                      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition ${active ? "bg-teal-400 font-semibold text-[#102642] shadow-lg shadow-black/10" : "text-slate-300 hover:bg-white/8 hover:text-white"}`}>
                      <Icon size={18} className="shrink-0" />
                      {!collapsed && <><span className="flex-1">{label}</span>{expandable && <ChevronDown size={14} />}</>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        {!collapsed && <div className="m-3 rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-sm font-semibold text-white">Need a hand?</p><p className="mt-1 text-xs leading-5 text-slate-400">Visit help center for product support.</p><button className="mt-3 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15">Help center</button></div>}
        <div className="border-t border-white/10 px-4 py-3 text-[10px] text-slate-500">{collapsed ? "v1.0" : "© 2026 Prince Catering"}</div>
      </aside>
    </>
  );
}
