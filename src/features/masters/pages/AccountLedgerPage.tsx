import { useMemo, useState } from "react";
import { ArrowDownUp, ChevronDown, Filter, MoreVertical, Plus, Search, X } from "lucide-react";

type AccountLedger = {
  id: number;
  name: string;
  code: string;
  group: string;
  openingBalance: number;
  balanceType: "Dr" | "Cr";
  status: "Active" | "Inactive";
};

type SortKey = "id" | "name" | "code" | "group" | "openingBalance" | "balanceType" | "status";

const ledgerGroups = [
  "Accounts Payable / Sundry Creditors",
  "Accounts Receivable / Sundry Debtors",
  "Cash at Bank",
  "Cash-in-Hand",
  "Duties and Taxes",
  "Expenses",
  "Income",
];

const initialLedgers: AccountLedger[] = [
  { id: 1, name: "Main Cash", code: "10001", group: "Cash-in-Hand", openingBalance: 12500, balanceType: "Dr", status: "Active" },
  { id: 2, name: "Main Bank Account", code: "10101", group: "Cash at Bank", openingBalance: 82500, balanceType: "Dr", status: "Active" },
  { id: 3, name: "Customer A", code: "11001", group: "Accounts Receivable / Sundry Debtors", openingBalance: 0, balanceType: "Dr", status: "Active" },
  { id: 4, name: "Customer B", code: "11002", group: "Accounts Receivable / Sundry Debtors", openingBalance: 2400, balanceType: "Dr", status: "Active" },
  { id: 5, name: "Supplier A", code: "20001", group: "Accounts Payable / Sundry Creditors", openingBalance: 0, balanceType: "Cr", status: "Active" },
  { id: 6, name: "Supplier B", code: "20002", group: "Accounts Payable / Sundry Creditors", openingBalance: 5600, balanceType: "Cr", status: "Active" },
  { id: 7, name: "Sales Revenue", code: "40001", group: "Income", openingBalance: 0, balanceType: "Cr", status: "Active" },
  { id: 8, name: "Office Expenses", code: "60001", group: "Expenses", openingBalance: 0, balanceType: "Dr", status: "Active" },
];

const columns: { label: string; key: SortKey }[] = [
  { label: "ID", key: "id" },
  { label: "Ledger Name", key: "name" },
  { label: "Ledger Code", key: "code" },
  { label: "Ledger Group", key: "group" },
  { label: "Opening Balance", key: "openingBalance" },
  { label: "Type", key: "balanceType" },
  { label: "Status", key: "status" },
];

const formatAmount = (amount: number) => amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AccountLedgerPage() {
  const [ledgers, setLedgers] = useState(initialLedgers);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [groupFilter, setGroupFilter] = useState("All Groups");
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({ key: "name", ascending: true });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [group, setGroup] = useState(ledgerGroups[0]);
  const [openingBalance, setOpeningBalance] = useState("0");
  const [balanceType, setBalanceType] = useState<"Dr" | "Cr">("Dr");

  const filteredLedgers = useMemo(() => ledgers
    .filter((ledger) => `${ledger.id} ${ledger.name} ${ledger.code} ${ledger.group}`.toLowerCase().includes(search.toLowerCase()))
    .filter((ledger) => status === "All" || ledger.status === status)
    .filter((ledger) => groupFilter === "All Groups" || ledger.group === groupFilter)
    .sort((a, b) => {
      const aValue = a[sort.key];
      const bValue = b[sort.key];
      const comparison = typeof aValue === "number" && typeof bValue === "number"
        ? aValue - bValue
        : String(aValue).localeCompare(String(bValue), undefined, { numeric: true, sensitivity: "base" });
      return sort.ascending ? comparison : -comparison;
    }), [groupFilter, ledgers, search, sort, status]);

  const openForm = (ledger?: AccountLedger) => {
    setEditingId(ledger?.id ?? null);
    setName(ledger?.name ?? "");
    setCode(ledger?.code ?? "");
    setGroup(ledger?.group ?? ledgerGroups[0]);
    setOpeningBalance(String(ledger?.openingBalance ?? 0));
    setBalanceType(ledger?.balanceType ?? "Dr");
    setFormOpen(true);
    setMenuId(null);
  };

  const saveLedger = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim();
    const balance = Number(openingBalance);
    if (!trimmedName || !trimmedCode || !Number.isFinite(balance) || balance < 0) return;
    if (editingId !== null) {
      setLedgers((current) => current.map((ledger) => ledger.id === editingId
        ? { ...ledger, name: trimmedName, code: trimmedCode, group, openingBalance: balance, balanceType }
        : ledger));
    } else {
      setLedgers((current) => [{
        id: Math.max(...current.map((ledger) => ledger.id), 0) + 1,
        name: trimmedName,
        code: trimmedCode,
        group,
        openingBalance: balance,
        balanceType,
        status: "Active",
      }, ...current]);
    }
    setFormOpen(false);
  };

  return <main className="mx-auto max-w-[1600px] space-y-5 bg-[#e8eaee] p-4 sm:p-6 xl:p-7">
    <div className="border-b border-slate-300 pb-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Accounting Master</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#275f99]">Account Ledger</h1>
    </div>

    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="flex items-center gap-2 text-[17px] font-semibold text-slate-800"><Filter size={20} /> Filters</div>
      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-400 xl:max-w-[350px]">
          <Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by ledger name or code..." className="min-w-0 flex-1 bg-transparent text-slate-700 outline-none placeholder:text-slate-400" />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[220px]">
            <span className="whitespace-nowrap">Group:</span><select aria-label="Filter by ledger group" value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)} className="w-full bg-transparent text-slate-700 outline-none"><option>All Groups</option>{ledgerGroups.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} />
          </label>
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[160px]">
            <span className="whitespace-nowrap">Status:</span><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="w-full bg-transparent text-slate-700 outline-none"><option>All</option><option>Active</option><option>Inactive</option></select><ChevronDown size={15} />
          </label>
          <button onClick={() => openForm()} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2360a8] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1d518f]"><Plus size={17} /> Add Account Ledger</button>
        </div>
      </div>
    </section>

    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] border-collapse text-left text-[13px] text-slate-800">
          <thead><tr className="bg-[#e9edf2] text-[11px] font-bold uppercase text-slate-800">
            {columns.map(({ label, key }) => <th key={key} className="border border-slate-300 px-2 py-3 sm:px-3"><button type="button" onClick={() => setSort((current) => ({ key, ascending: current.key === key ? !current.ascending : true }))} className="inline-flex items-center gap-1.5 hover:text-blue-700">{label}<ArrowDownUp size={12} /></button></th>)}
            <th className="w-10 border border-slate-300 px-2 py-3" />
          </tr></thead>
          <tbody>{filteredLedgers.map((ledger) => <tr key={ledger.id} className="odd:bg-white even:bg-[#f1f2f4] hover:bg-teal-50/60">
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{ledger.id}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{ledger.name}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{ledger.code}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{ledger.group}</td>
            <td className="border border-slate-300 px-2 py-2 text-right sm:px-3">{formatAmount(ledger.openingBalance)}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{ledger.balanceType}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3"><span className={ledger.status === "Active" ? "text-emerald-700" : "text-slate-500"}>{ledger.status}</span></td>
            <td className="relative border border-slate-300 px-2 py-1 text-center">
              <button aria-label={`Actions for ${ledger.name}`} aria-expanded={menuId === ledger.id} onClick={() => setMenuId((current) => current === ledger.id ? null : ledger.id)} className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"><MoreVertical size={17} /></button>
              {menuId === ledger.id && <div className="absolute right-8 top-1 z-10 w-32 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-lg">
                <button onClick={() => openForm(ledger)} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">Edit</button>
                <button onClick={() => { setLedgers((current) => current.map((row) => row.id === ledger.id ? { ...row, status: row.status === "Active" ? "Inactive" : "Active" } : row)); setMenuId(null); }} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">{ledger.status === "Active" ? "Deactivate" : "Activate"}</button>
              </div>}
            </td>
          </tr>)}</tbody>
        </table>
        {filteredLedgers.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No account ledgers match your filters.</p>}
      </div>
    </section>

    {formOpen && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
      <form onSubmit={saveLedger} className="my-auto w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Accounting Master</p><h2 className="mt-1 text-xl font-bold text-slate-900">{editingId === null ? "Add Account Ledger" : "Edit Account Ledger"}</h2></div><button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-700">Ledger name<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">Ledger code<input required value={code} onChange={(event) => setCode(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Ledger group<select value={group} onChange={(event) => setGroup(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100">{ledgerGroups.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="text-xs font-semibold text-slate-700">Opening balance<input type="number" min="0" step="0.01" value={openingBalance} onChange={(event) => setOpeningBalance(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">Balance type<select value={balanceType} onChange={(event) => setBalanceType(event.target.value as "Dr" | "Cr")} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"><option value="Dr">Debit (Dr)</option><option value="Cr">Credit (Cr)</option></select></label>
        </div>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-lg bg-[#2360a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1d518f]">{editingId === null ? "Save ledger" : "Save changes"}</button></div>
      </form>
    </div>}
  </main>;
}
