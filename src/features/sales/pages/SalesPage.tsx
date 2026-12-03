import { useMemo, useState } from "react";
import {
  CalendarDays,
  ArrowDownUp,
  ChevronDown,
  Download,
  FileDown,
  Filter,
  HandCoins,
  MoreVertical,
  Plus,
  Printer,
  Search,
  WalletCards,
} from "lucide-react";
import CreateSaleInvoicePage, { type SaleInvoiceResult } from "./CreateSaleInvoicePage";

type SaleRow = {
  date: string;
  invoice: string;
  account: string;
  payment: "Cash" | "Credit";
  total: number;
  balance: number;
  status: "NOT_CLEARED" | "NOT_REPORTED";
};

type SortKey = "date" | "invoice" | "account" | "payment" | "total" | "balance" | "status";
type SortDirection = "asc" | "desc";

const initialSales: SaleRow[] = [
  { date: "01-09-2026", invoice: "24", account: "Customer A", payment: "Credit", total: 504, balance: 504, status: "NOT_CLEARED" },
  { date: "01-09-2026", invoice: "23", account: "Customer A", payment: "Cash", total: 504, balance: 0, status: "NOT_CLEARED" },
  { date: "30-08-2026", invoice: "22", account: "—", payment: "Cash", total: 63, balance: 0, status: "NOT_REPORTED" },
  { date: "30-08-2026", invoice: "21", account: "—", payment: "Cash", total: 31.5, balance: 0, status: "NOT_REPORTED" },
  { date: "29-08-2026", invoice: "20", account: "—", payment: "Cash", total: 31.5, balance: 0, status: "NOT_REPORTED" },
  { date: "19-08-2026", invoice: "19", account: "Customer A", payment: "Cash", total: 31.5, balance: 0, status: "NOT_CLEARED" },
  { date: "01-08-2026", invoice: "18", account: "Customer A", payment: "Cash", total: 31.5, balance: 0, status: "NOT_CLEARED" },
  { date: "23-07-2026", invoice: "17", account: "Customer A", payment: "Cash", total: 31.5, balance: 0, status: "NOT_CLEARED" },
  { date: "25-06-2026", invoice: "16", account: "Customer A", payment: "Cash", total: 31.5, balance: 0, status: "NOT_CLEARED" },
  { date: "25-06-2026", invoice: "15", account: "Customer A", payment: "Cash", total: 31.5, balance: 0, status: "NOT_CLEARED" },
  { date: "25-06-2026", invoice: "14", account: "Customer A", payment: "Cash", total: 31.5, balance: 0, status: "NOT_CLEARED" },
  { date: "23-06-2026", invoice: "13", account: "Customer A", payment: "Cash", total: 126, balance: 0, status: "NOT_CLEARED" },
  { date: "23-06-2026", invoice: "12", account: "—", payment: "Cash", total: 504, balance: 0, status: "NOT_REPORTED" },
];

const money = (value: number) => `SAR ${value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
const toDateValue = (value: string) => {
  const [day, month, year] = value.split("-").map(Number);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};
const toTimestamp = (value: string) => new Date(`${value}T00:00:00`).getTime();

function SummaryCard({ title, value, icon: Icon, tone }: { title: string; value: string; icon: typeof WalletCards; tone: "green" | "orange" | "blue" }) {
  const tones = { green: "text-emerald-600", orange: "text-amber-600", blue: "text-blue-600" };
  return <div className="flex min-w-0 items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-[0_2px_6px_rgba(15,23,42,0.08)]">
    <div><p className="text-[18px] font-bold text-[#275f99]">{title}</p><p className="mt-1 text-[19px] font-bold tracking-tight text-slate-900">{value}</p></div>
    <Icon size={38} strokeWidth={1.8} className={tones[tone]} />
  </div>;
}

export default function SalesPage() {
  const [sales, setSales] = useState(initialSales);
  const [creatingInvoice, setCreatingInvoice] = useState(false);
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("All Branches");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; direction: SortDirection }>({ key: "date", direction: "desc" });
  const filteredSales = useMemo(() => {
    const result = sales.filter((row) => {
      const matchesSearch = `${row.invoice} ${row.account} ${row.payment} ${row.status}`.toLowerCase().includes(search.toLowerCase());
      const rowDate = toDateValue(row.date);
      const matchesFrom = !fromDate || rowDate >= fromDate;
      const matchesTo = !toDate || rowDate <= toDate;
      const matchesBranch = branch === "All Branches" || branch === "Main Branch";
      return matchesSearch && matchesFrom && matchesTo && matchesBranch;
    });
    return result.sort((a, b) => {
      const aValue = sort.key === "date" ? toTimestamp(toDateValue(a.date)) : sort.key === "invoice" ? Number(a.invoice) : a[sort.key];
      const bValue = sort.key === "date" ? toTimestamp(toDateValue(b.date)) : sort.key === "invoice" ? Number(b.invoice) : b[sort.key];
      const comparison = typeof aValue === "number" && typeof bValue === "number" ? aValue - bValue : String(aValue).localeCompare(String(bValue));
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [branch, fromDate, sales, search, sort, toDate]);
  const toggleSort = (key: SortKey) => setSort((current) => ({ key, direction: current.key === key && current.direction === "asc" ? "desc" : "asc" }));
  const received = sales.reduce((sum, row) => sum + row.total - row.balance, 0);
  const due = sales.reduce((sum, row) => sum + row.balance, 0);

  if (creatingInvoice) {
    const invoiceNumber = String(Math.max(...sales.map((row) => Number(row.invoice) || 0), 0) + 1);
    const saveInvoice = (invoice: SaleInvoiceResult) => {
      setSales((current) => [{
        ...invoice,
        status: invoice.payment === "Cash" ? "NOT_REPORTED" : "NOT_CLEARED",
      }, ...current]);
      setCreatingInvoice(false);
    };
    return <CreateSaleInvoicePage invoiceNumber={invoiceNumber} onClose={() => setCreatingInvoice(false)} onSave={saveInvoice} />;
  }

  return <main className="mx-auto max-w-[1600px] space-y-5 bg-[#e8eaee] p-4 sm:p-6 xl:p-7">
    <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[1fr_42px_1fr_42px_1fr]">
      <SummaryCard title="Received" value={money(received)} icon={WalletCards} tone="green" />
      <span className="hidden text-center text-2xl text-slate-800 lg:block">+</span>
      <SummaryCard title="Amount Due" value={money(due)} icon={HandCoins} tone="orange" />
      <span className="hidden text-center text-2xl text-slate-800 lg:block">=</span>
      <SummaryCard title="Total Sale" value={money(received + due)} icon={HandCoins} tone="blue" />
    </div>

    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-2 text-[17px] font-semibold text-slate-800"><Filter size={21} strokeWidth={1.8} /> Filters</div>
        <div className="flex flex-wrap gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"><Download size={15} className="text-emerald-600" /> EXCEL</button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"><FileDown size={15} className="text-rose-500" /> PDF</button>
          <button onClick={() => setCreatingInvoice(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#2360a8] px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1d518f]"><Plus size={17} /> Add Sales</button>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <label className="flex h-10 max-w-full items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-400 xl:w-[335px]"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by invoice no and account name..." className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-400" /></label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[168px]"><select value={branch} onChange={(event) => setBranch(event.target.value)} className="w-full appearance-none bg-transparent outline-none"><option>All Branches</option><option>Main Branch</option></select><ChevronDown size={16} /></label>
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[160px]"><CalendarDays size={16} /><input aria-label="From Date" type="date" value={fromDate} max={toDate || undefined} onChange={(event) => setFromDate(event.target.value)} className="w-full min-w-0 bg-transparent outline-none" /></label>
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[160px]"><CalendarDays size={16} /><input aria-label="To Date" type="date" value={toDate} min={fromDate || undefined} onChange={(event) => setToDate(event.target.value)} className="w-full min-w-0 bg-transparent outline-none" /></label>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[1050px] border-collapse text-left text-[13px] text-slate-700">
          <thead><tr className="bg-[#e9edf2] text-[12px] font-bold uppercase text-slate-700">
            {([['Date', 'date'], ['Invoice No', 'invoice'], ['Account Name', 'account'], ['Payment Type', 'payment'], ['Total Amount', 'total'], ['Balance', 'balance'], ['Submission Status', 'status']] as [string, SortKey][]).map(([heading, key]) => <th key={heading} className="border border-slate-300 px-3 py-3"><button type="button" onClick={() => toggleSort(key)} aria-label={`Sort by ${heading} ${sort.key === key && sort.direction === "asc" ? "bottom to top" : "top to bottom"}`} className="inline-flex items-center gap-1 hover:text-blue-700">{heading}<span className="text-[11px]">{sort.key === key ? (sort.direction === "asc" ? "↑" : "↓") : <ArrowDownUp size={12} />}</span></button></th>)}
            <th className="border border-slate-300 px-3 py-3">Print</th><th className="border border-slate-300 px-3 py-3" />
          </tr></thead>
          <tbody>{filteredSales.map((row) => <tr key={row.invoice} className="odd:bg-white even:bg-[#f7f8fa]">
            <td className="border border-slate-300 px-3 py-2.5">{row.date}</td><td className="border border-slate-300 px-3 py-2.5">{row.invoice}</td><td className="border border-slate-300 px-3 py-2.5">{row.account}</td><td className="border border-slate-300 px-3 py-2.5">{row.payment}</td><td className="border border-slate-300 px-3 py-2.5 text-right">{row.total.toFixed(1)}</td><td className="border border-slate-300 px-3 py-2.5 text-right">{row.balance.toFixed(1)}</td><td className="border border-slate-300 px-3 py-2.5">{row.status}</td><td className="border border-slate-300 px-3 py-2.5 text-center"><button aria-label={`Print invoice ${row.invoice}`} className="text-slate-500 hover:text-blue-600"><Printer size={17} /></button></td><td className="border border-slate-300 px-3 py-2.5 text-center"><button aria-label={`More actions for invoice ${row.invoice}`} className="text-slate-700 hover:text-blue-600"><MoreVertical size={17} /></button></td>
          </tr>)}</tbody>
        </table>
        {filteredSales.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No sales match your search.</p>}
      </div>
    </section>
  </main>;
}
