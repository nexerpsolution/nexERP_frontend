import { useQuery } from "@tanstack/react-query";
import { ArrowDownRight, ArrowUpRight, Banknote, Boxes, Download, HandCoins, Sparkles, WalletCards } from "lucide-react";
import { getChartData, getDashboardStats } from "../api/dashboardApi";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { setReportPeriod, type ReportPeriod } from "../../../app/store";
import ChartCards from "../components/ChartCards";
import StatCard from "../components/StatCard";
import SummaryCard from "../components/SummaryCard";

const currency = (amount: number) => `SAR ${amount.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
const periods: ReportPeriod[] = ["Daily", "Weekly", "Monthly", "Yearly"];

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const period = useAppSelector((state) => state.ui.reportPeriod);
  const statsQuery = useQuery({ queryKey: ["dashboard-stats"], queryFn: getDashboardStats });
  const chartQuery = useQuery({ queryKey: ["dashboard-chart", period], queryFn: () => getChartData(period) });

  if (statsQuery.isPending || chartQuery.isPending) {
    return <div className="grid min-h-[50vh] place-items-center"><div className="flex items-center gap-3 text-sm text-slate-500"><span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />Loading dashboard...</div></div>;
  }
  if (statsQuery.isError || chartQuery.isError || !statsQuery.data || !chartQuery.data) {
    return <div className="rounded-2xl border border-rose-200 bg-white p-6 text-sm text-rose-700">Could not load dashboard data. Please try refreshing the page.</div>;
  }

  const stats = statsQuery.data;
  return (
    <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 xl:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Business overview</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">Dashboard</h1><p className="mt-1 text-sm text-slate-500">Here’s what’s happening with your business today.</p></div>
        <button onClick={() => { void statsQuery.refetch(); void chartQuery.refetch(); }} className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 sm:self-auto"><Download size={15} /> Refresh report</button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard title="Total Receivable" value={currency(stats.receivable)} icon={WalletCards} tone="teal" change="Outstanding customer balances" />
        <StatCard title="Total Payable" value={currency(stats.payable)} icon={Banknote} tone="blue" change="Outstanding supplier balances" />
        <StatCard title="Cash in Hand" value={currency(stats.cashInHand)} icon={HandCoins} tone="violet" change="Available cash balance" />
        <StatCard title="Closing Stock" value={currency(stats.closingStock)} icon={Boxes} tone="amber" change="Current inventory valuation" />
      </div>

      <ChartCards data={chartQuery.data} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-lg font-bold text-slate-900">Financial summary</h2><p className="mt-0.5 text-xs text-slate-500">Review performance for your selected period.</p></div>
        <div className="inline-flex w-fit rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {periods.map((item) => <button key={item} onClick={() => dispatch(setReportPeriod(item))} className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${period === item ? "bg-[#142b4a] text-white shadow-sm" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}>{item}</button>)}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard title="Total Sales" value={currency(stats.totalSales)} icon={<ArrowUpRight size={16} />} accent="text-teal-700 bg-teal-50" />
        <SummaryCard title="Total Purchase" value={currency(stats.totalPurchase)} icon={<ArrowDownRight size={16} />} accent="text-blue-700 bg-blue-50" />
        <SummaryCard title="Total Expenses" value={currency(stats.totalExpenses)} icon={<ArrowDownRight size={16} />} accent="text-rose-700 bg-rose-50" />
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#142b4a] to-teal-700 p-5 text-white shadow-sm"><div className="absolute -right-5 -top-8 h-28 w-28 rounded-full border-[18px] border-white/10" /><div className="relative flex items-center gap-2 text-xs font-semibold text-teal-100"><Sparkles size={16} /> Smart insights</div><p className="relative mt-3 text-lg font-bold">AI Reports</p><p className="relative mt-1 text-xs text-white/70">Get a quick overview of your business performance.</p><button onClick={() => window.alert("Connect your AI reporting endpoint to enable this feature.")} className="relative mt-4 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#142b4a] hover:bg-teal-50">Explore reports</button></div>
      </div>
    </div>
  );
}
