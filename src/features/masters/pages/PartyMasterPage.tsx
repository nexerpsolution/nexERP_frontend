import { useMemo, useState } from "react";
import { ArrowDownUp, ChevronDown, Filter, MoreVertical, Plus, Search, X } from "lucide-react";

type PartyKind = "Supplier" | "Customer";
type Party = {
  id: number;
  name: string;
  code: string;
  contact: string;
  phone: string;
  email: string;
  openingBalance: number;
  balanceType: "Dr" | "Cr";
  status: "Active" | "Inactive";
};
type SortKey = "id" | "name" | "code" | "contact" | "phone" | "openingBalance" | "status";

const initialParties: Record<PartyKind, Party[]> = {
  Supplier: [
    { id: 1, name: "Supplier A", code: "SUP-001", contact: "Ahmed Ali", phone: "+966 50 123 4567", email: "ahmed@example.com", openingBalance: 0, balanceType: "Cr", status: "Active" },
    { id: 2, name: "Supplier B", code: "SUP-002", contact: "Sara Hassan", phone: "+966 55 234 5678", email: "sara@example.com", openingBalance: 5600, balanceType: "Cr", status: "Active" },
    { id: 3, name: "Local Food Supplies", code: "SUP-003", contact: "Omar Khalid", phone: "+966 54 345 6789", email: "orders@example.com", openingBalance: 1250, balanceType: "Cr", status: "Active" },
  ],
  Customer: [
    { id: 1, name: "Customer A", code: "CUS-001", contact: "Khalid Mansour", phone: "+966 50 456 7890", email: "khalid@example.com", openingBalance: 0, balanceType: "Dr", status: "Active" },
    { id: 2, name: "Customer B", code: "CUS-002", contact: "Mona Saleh", phone: "+966 55 567 8901", email: "mona@example.com", openingBalance: 2400, balanceType: "Dr", status: "Active" },
    { id: 3, name: "Walk-in Customer", code: "CUS-003", contact: "Accounts Desk", phone: "+966 54 678 9012", email: "", openingBalance: 0, balanceType: "Dr", status: "Active" },
  ],
};

const columns: { label: string; key: SortKey }[] = [
  { label: "ID", key: "id" },
  { label: "Name", key: "name" },
  { label: "Code", key: "code" },
  { label: "Contact Person", key: "contact" },
  { label: "Phone", key: "phone" },
  { label: "Opening Balance", key: "openingBalance" },
  { label: "Status", key: "status" },
];

const formatAmount = (amount: number) => amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function PartyMasterPage({ kind }: { kind: PartyKind }) {
  const [parties, setParties] = useState(initialParties[kind]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({ key: "name", ascending: true });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [contact, setContact] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [openingBalance, setOpeningBalance] = useState("0");
  const [balanceType, setBalanceType] = useState<"Dr" | "Cr">(kind === "Customer" ? "Dr" : "Cr");

  const filteredParties = useMemo(() => parties
    .filter((party) => `${party.id} ${party.name} ${party.code} ${party.contact} ${party.phone} ${party.email}`.toLowerCase().includes(search.toLowerCase()))
    .filter((party) => status === "All" || party.status === status)
    .sort((a, b) => {
      const aValue = a[sort.key];
      const bValue = b[sort.key];
      const comparison = typeof aValue === "number" && typeof bValue === "number"
        ? aValue - bValue
        : String(aValue).localeCompare(String(bValue), undefined, { numeric: true, sensitivity: "base" });
      return sort.ascending ? comparison : -comparison;
    }), [parties, search, sort, status]);

  const openForm = (party?: Party) => {
    setEditingId(party?.id ?? null);
    setName(party?.name ?? "");
    setCode(party?.code ?? "");
    setContact(party?.contact ?? "");
    setPhone(party?.phone ?? "");
    setEmail(party?.email ?? "");
    setOpeningBalance(String(party?.openingBalance ?? 0));
    setBalanceType(party?.balanceType ?? (kind === "Customer" ? "Dr" : "Cr"));
    setFormOpen(true);
    setMenuId(null);
  };

  const saveParty = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim();
    const balance = Number(openingBalance);
    if (!trimmedName || !trimmedCode || !Number.isFinite(balance) || balance < 0) return;
    const partyDetails = {
      name: trimmedName,
      code: trimmedCode,
      contact: contact.trim(),
      phone: phone.trim(),
      email: email.trim(),
      openingBalance: balance,
      balanceType,
    };
    if (editingId !== null) {
      setParties((current) => current.map((party) => party.id === editingId ? { ...party, ...partyDetails } : party));
    } else {
      setParties((current) => [{ id: Math.max(...current.map((party) => party.id), 0) + 1, ...partyDetails, status: "Active" }, ...current]);
    }
    setFormOpen(false);
  };

  const singular = kind;
  const title = `${kind} Master`;

  return <main className="mx-auto max-w-[1600px] space-y-5 bg-[#e8eaee] p-4 sm:p-6 xl:p-7">
    <div className="border-b border-slate-300 pb-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Accounting Master</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#275f99]">{title}</h1>
    </div>

    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="flex items-center gap-2 text-[17px] font-semibold text-slate-800"><Filter size={20} /> Filters</div>
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-400 md:max-w-[350px]">
          <Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${kind.toLowerCase()} name, code or contact...`} className="min-w-0 flex-1 bg-transparent text-slate-700 outline-none placeholder:text-slate-400" />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[176px]">
            <span className="whitespace-nowrap">Status:</span><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="w-full bg-transparent text-slate-700 outline-none"><option>All</option><option>Active</option><option>Inactive</option></select><ChevronDown size={15} />
          </label>
          <button onClick={() => openForm()} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2360a8] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1d518f]"><Plus size={17} /> Add {singular}</button>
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
          <tbody>{filteredParties.map((party) => <tr key={party.id} className="odd:bg-white even:bg-[#f1f2f4] hover:bg-teal-50/60">
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{party.id}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{party.name}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{party.code}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{party.contact || "—"}</td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3">{party.phone || "—"}</td>
            <td className="border border-slate-300 px-2 py-2 text-right sm:px-3">{formatAmount(party.openingBalance)} <span className="text-slate-500">{party.balanceType}</span></td>
            <td className="border border-slate-300 px-2 py-2 sm:px-3"><span className={party.status === "Active" ? "text-emerald-700" : "text-slate-500"}>{party.status}</span></td>
            <td className="relative border border-slate-300 px-2 py-1 text-center">
              <button aria-label={`Actions for ${party.name}`} aria-expanded={menuId === party.id} onClick={() => setMenuId((current) => current === party.id ? null : party.id)} className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"><MoreVertical size={17} /></button>
              {menuId === party.id && <div className="absolute right-8 top-1 z-10 w-32 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-lg">
                <button onClick={() => openForm(party)} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">Edit</button>
                <button onClick={() => { setParties((current) => current.map((row) => row.id === party.id ? { ...row, status: row.status === "Active" ? "Inactive" : "Active" } : row)); setMenuId(null); }} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">{party.status === "Active" ? "Deactivate" : "Activate"}</button>
              </div>}
            </td>
          </tr>)}</tbody>
        </table>
        {filteredParties.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No {kind.toLowerCase()} records match your filters.</p>}
      </div>
    </section>

    {formOpen && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
      <form onSubmit={saveParty} className="my-auto w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Accounting Master</p><h2 className="mt-1 text-xl font-bold text-slate-900">{editingId === null ? `Add ${singular}` : `Edit ${singular}`}</h2></div><button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-700">{singular} name<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">{singular} code<input required value={code} onChange={(event) => setCode(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">Contact person<input value={contact} onChange={(event) => setContact(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">Phone<input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">Opening balance<input type="number" min="0" step="0.01" value={openingBalance} onChange={(event) => setOpeningBalance(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700 sm:col-span-2">Balance type<select value={balanceType} onChange={(event) => setBalanceType(event.target.value as "Dr" | "Cr")} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"><option value="Dr">Debit (Dr)</option><option value="Cr">Credit (Cr)</option></select></label>
        </div>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-lg bg-[#2360a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1d518f]">{editingId === null ? `Save ${kind.toLowerCase()}` : "Save changes"}</button></div>
      </form>
    </div>}
  </main>;
}
