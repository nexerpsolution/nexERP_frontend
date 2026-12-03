import { useState } from "react";
import { useAppSelector } from "./app/hooks";
import Sidebar from "./layout/components/Sidebar";
import Topbar from "./layout/components/Topbar";
import DashboardPage from "./features/dashboard/pages/DashboardPage";
import SalesPage from "./features/sales/pages/SalesPage";

export default function App() {
  const collapsed = !useAppSelector((state) => state.ui.sidebarOpen);
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="min-h-screen bg-[#f3f6fa]">
      <Sidebar collapsed={collapsed} activePage={activePage} onNavigate={setActivePage} />
      <div className={`min-h-screen transition-[margin] duration-200 ${collapsed ? "lg:ml-[78px]" : "lg:ml-[258px]"}`}>
        <Topbar activePage={activePage} />
        {activePage === "Dashboard" ? <DashboardPage /> : activePage === "Sale" ? <SalesPage /> : (
          <main className="p-4 sm:p-6 xl:p-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Workspace</p>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">{activePage}</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">This page is ready for implementation. Add the relevant feature component and connect its API with TanStack Query.</p>
              <button onClick={() => setActivePage("Dashboard")} className="mt-5 rounded-xl bg-[#142b4a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1c3c63]">Back to dashboard</button>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
