import { useMemo, useState } from "react";
import { ArrowDownUp, ChevronDown, Filter, MoreVertical, Plus, Search, X } from "lucide-react";

type LedgerGroup = {
  id: number;
  name: string;
  code: string;
  finalAccount: string;
  status: "Active" | "Inactive";
};

type SortKey = "id" | "name" | "code" | "finalAccount" | "status";

const initialGroups: LedgerGroup[] = [
  { id: 64, name: "a1", code: "62020", finalAccount: "P", status: "Active" },
  { id: 68, name: "a3", code: "62023", finalAccount: "P", status: "Active" },
  { id: 71, name: "acc1", code: "62026", finalAccount: "M", status: "Active" },
  { id: 27, name: "Accounts Payable / Sundry Creditors", code: "20000", finalAccount: "T", status: "Active" },
  { id: 26, name: "Accounts Receivable / Sundry Debtors", code: "11000", finalAccount: "T", status: "Active" },
  { id: 32, name: "Accumulated Depreciation", code: "17000", finalAccount: "-", status: "Active" },
  { id: 45, name: "anas test", code: "62007", finalAccount: "P", status: "Active" },
  { id: 51, name: "asuhih", code: "62010", finalAccount: "T", status: "Active" },
  { id: 30, name: "Asset", code: "1", finalAccount: "-", status: "Active" },
  { id: 3, name: "Capital / Equity", code: "3", finalAccount: "-", status: "Active" },
  { id: 1, name: "Cash at Bank", code: "10100", finalAccount: "-", status: "Active" },
  { id: 4, name: "Cash-in-Hand", code: "10000", finalAccount: "P", status: "Active" },
  { id: 38, name: "Cost of Sales / Direct Exp", code: "55000", finalAccount: "-", status: "Active" },
  { id: 37, name: "Cost of Sales / Purchase", code: "5", finalAccount: "-", status: "Active" },
  { id: 7, name: "Duties and Taxes", code: "23000", finalAccount: "-", status: "Active" },
  { id: 8, name: "Expenses", code: "6", finalAccount: "-", status: "Active" },
  { id: 10, name: "Fixed Assets", code: "15000", finalAccount: "P", status: "Active" },
  { id: 52, name: "gjkjrhfj", code: "55001", finalAccount: "B", status: "Active" },
  { id: 11, name: "Income", code: "40000", finalAccount: "-", status: "Active" },
  { id: 9, name: "Indirect / Admin Expenses", code: "60000", finalAccount: "-", status: "Active" },
  { id: 13, name: "Investments", code: "8", finalAccount: "-", status: "Active" },
  { id: 70, name: "is get", code: "62025", finalAccount: "P", status: "Active" },
];

const columns: { label: string; key: SortKey }[] = [
  { label: "ID", key: "id" },
  { label: "Group Name", key: "name" },
  { label: "Group Code", key: "code" },
  { label: "Final Account", key: "finalAccount" },
  { label: "Status", key: "status" },
];

export default function LedgerGroupMasterPage() {
  const [groups, setGroups] = useState(initialGroups);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({ key: "name", ascending: true });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [finalAccount, setFinalAccount] = useState("-");

  const filteredGroups = useMemo(() => groups
    .filter((group) => `${group.id} ${group.name} ${group.code} ${group.finalAccount}`.toLowerCase().includes(search.toLowerCase()))
    .filter((group) => status === "All" || group.status === status)
    .sort((a, b) => {
      const aValue = a[sort.key];
      const bValue = b[sort.key];
      const comparison = typeof aValue === "number" && typeof bValue === "number"
        ? aValue - bValue
        : String(aValue).localeCompare(String(bValue), undefined, { numeric: true, sensitivity: "base" });
      return sort.ascending ? comparison : -comparison;
    }), [groups, search, sort, status]);

  const openForm = (group?: LedgerGroup) => {
    setEditingId(group?.id ?? null);
    setName(group?.name ?? "");
    setCode(group?.code ?? "");
    setFinalAccount(group?.finalAccount ?? "-");
    setFormOpen(true);
    setMenuId(null);
  };

  const saveGroup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim();
    if (!trimmedName || !trimmedCode) return;
    if (editingId !== null) {
      setGroups((current) => current.map((group) => group.id === editingId
        ? { ...group, name: trimmedName, code: trimmedCode, finalAccount }
        : group));
    } else {
      setGroups((current) => [{ id: Math.max(...current.map((group) => group.id), 0) + 1, name: trimmedName, code: trimmedCode, finalAccount, status: "Active" }, ...current]);
    }
    setFormOpen(false);
  };

  return <main className="mx-auto max-w-[1600px] space-y-5 bg-[#e8eaee] p-4 sm:p-6 xl:p-7">
    <div className="border-b border-slate-300 pb-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Accounting Master</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#275f99]">Ledger Group Master</h1>
    </div>

    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="flex items-center gap-2 text-[17px] font-semibold text-slate-800"><Filter size={20} /> Filters</div>
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-400 md:max-w-[350px]">
          <Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by group name..." className="min-w-0 flex-1 bg-transparent text-slate-700 outline-none placeholder:text-slate-400" />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[176px]">
            <span className="whitespace-nowrap">Status:</span><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="w-full bg-transparent text-slate-700 outline-none"><option>All</option><option>Active</option><option>Inactive</option></select><ChevronDown size={15} />
          </label>
          <button onClick={() => openForm()} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2360a8] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1d518f]"><Plus size={17} /> Add Ledger Group</button>
        </div>
      </div>
    </section>

    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-[13px] text-slate-800">
          <thead><tr className="bg-[#e9edf2] text-[11px] font-bold uppercase text-slate-800">
            {columns.map(({ label, key }) => <th key={key} className="border border-slate-300 px-2 py-3 sm:px-3"><button type="button" onClick={() => setSort((current) => ({ key, ascending: current.key === key ? !current.ascending : true }))} className="inline-flex items-center gap-1.5 hover:text-blue-700">{label}<ArrowDownUp size={12} /></button></th>)}
            <th className="w-10 border border-slate-300 px-2 py-3" />
          </tr></thead>
          <tbody>{filteredGroups.map((group) => <tr key={group.id} className="odd:bg-white even:bg-[#f1f2f4] hover:bg-teal-50/60">
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{group.id}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{group.name}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{group.code}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{group.finalAccount}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3"><span className={group.status === "Active" ? "text-emerald-700" : "text-slate-500"}>{group.status}</span></td>
            <td className="relative border border-slate-300 px-2 py-1 text-center">
              <button aria-label={`Actions for ${group.name}`} aria-expanded={menuId === group.id} onClick={() => setMenuId((current) => current === group.id ? null : group.id)} className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"><MoreVertical size={17} /></button>
              {menuId === group.id && <div className="absolute right-8 top-1 z-10 w-32 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-lg">
                <button onClick={() => openForm(group)} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">Edit</button>
                <button onClick={() => { setGroups((current) => current.map((row) => row.id === group.id ? { ...row, status: row.status === "Active" ? "Inactive" : "Active" } : row)); setMenuId(null); }} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">{group.status === "Active" ? "Deactivate" : "Activate"}</button>
              </div>}
            </td>
          </tr>)}</tbody>
        </table>
        {filteredGroups.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No ledger groups match your filters.</p>}
      </div>
    </section>

    {formOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
      <form onSubmit={saveGroup} className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Accounting Master</p><h2 className="mt-1 text-xl font-bold text-slate-900">{editingId === null ? "Add Ledger Group" : "Edit Ledger Group"}</h2></div><button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-700">Group name<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">Group code<input required value={code} onChange={(event) => setCode(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Final account<select value={finalAccount} onChange={(event) => setFinalAccount(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"><option value="-">-</option><option value="P">P</option><option value="M">M</option><option value="T">T</option><option value="B">B</option></select></label>
        </div>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-lg bg-[#2360a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1d518f]">{editingId === null ? "Save group" : "Save changes"}</button></div>
      </form>
    </div>}
  </main>;
}
