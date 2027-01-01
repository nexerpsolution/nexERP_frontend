import { useMemo, useState } from "react";
import { ArrowDownUp, ChevronDown, Filter, MoreVertical, Plus, Search, X } from "lucide-react";

type CatalogKey =
  | "Branch"
  | "Godown Group"
  | "Godown / StockPoint"
  | "Salesman Group"
  | "Sales Executive"
  | "Cost Center Groups"
  | "Cost Centers"
  | "Currency"
  | "Currency Conversion";
type MasterStatus = "Active" | "Inactive";
type CatalogRecord = {
  id: number;
  name: string;
  code?: string;
  values: Record<string, string>;
  status: MasterStatus;
};
type CatalogField = {
  key: string;
  label: string;
  tableLabel?: string;
  type?: "text" | "tel" | "email" | "number" | "date" | "select";
  required?: boolean;
  optionsFrom?: CatalogKey;
  relationDisplay?: "id" | "code";
  min?: string;
  step?: string;
};
type CatalogConfig = {
  category: "Branch / Godown" | "Payroll Master" | "Currency Master";
  title: CatalogKey;
  nameLabel: string;
  searchLabel?: string;
  codeLabel?: string;
  showId?: boolean;
  showName?: boolean;
  tableFieldKeys?: string[];
  fields: CatalogField[];
};

const catalogConfigs: Record<CatalogKey, CatalogConfig> = {
  Branch: {
    category: "Branch / Godown",
    title: "Branch",
    nameLabel: "Branch Name",
    fields: [
      { key: "alias", label: "Alias", required: false },
      { key: "phone", label: "Phone", type: "tel", required: false },
      { key: "email", label: "Email", type: "email", required: false },
    ],
  },
  "Godown Group": {
    category: "Branch / Godown",
    title: "Godown Group",
    nameLabel: "Godown Group Name",
    showId: true,
    fields: [],
  },
  "Godown / StockPoint": {
    category: "Branch / Godown",
    title: "Godown / StockPoint",
    nameLabel: "Godown Name",
    showId: true,
    tableFieldKeys: [],
    fields: [
      { key: "group", label: "Godown Group", type: "select", optionsFrom: "Godown Group" },
      { key: "branch", label: "Branch", type: "select", optionsFrom: "Branch" },
    ],
  },
  "Salesman Group": {
    category: "Payroll Master",
    title: "Salesman Group",
    nameLabel: "Group Name",
    showId: true,
    fields: [
      { key: "secondName", label: "Second Name", required: false },
      { key: "printName", label: "Print Name", required: false },
    ],
  },
  "Sales Executive": {
    category: "Payroll Master",
    title: "Sales Executive",
    nameLabel: "Salesman Name",
    codeLabel: "Code",
    fields: [
      { key: "phone", label: "Phone", type: "tel", required: false },
      { key: "email", label: "Email", type: "email", required: false },
      { key: "group", label: "Salesman Group", tableLabel: "Group ID", type: "select", optionsFrom: "Salesman Group" },
    ],
  },
  "Cost Center Groups": {
    category: "Currency Master",
    title: "Cost Center Groups",
    nameLabel: "Group Name",
    showId: true,
    fields: [
      { key: "secondName", label: "Second Name", required: false },
      { key: "printName", label: "Print Name", required: false },
    ],
  },
  "Cost Centers": {
    category: "Currency Master",
    title: "Cost Centers",
    nameLabel: "Cost Center Name",
    codeLabel: "Code",
    showId: true,
    fields: [
      { key: "group", label: "Group ID", type: "select", optionsFrom: "Cost Center Groups", relationDisplay: "id" },
    ],
  },
  Currency: {
    category: "Currency Master",
    title: "Currency",
    nameLabel: "Currency Name",
    codeLabel: "Currency Code",
    fields: [
      { key: "symbol", label: "Symbol" },
      { key: "decimalPlaces", label: "Decimal Places", type: "number", min: "0", step: "1" },
    ],
  },
  "Currency Conversion": {
    category: "Currency Master",
    title: "Currency Conversion",
    nameLabel: "Conversion Name",
    searchLabel: "currency pair",
    showId: true,
    showName: false,
    fields: [
      { key: "fromCurrency", label: "From Currency", type: "select", optionsFrom: "Currency", relationDisplay: "code" },
      { key: "toCurrency", label: "To Currency", type: "select", optionsFrom: "Currency", relationDisplay: "code" },
      { key: "rate", label: "Exchange Rate", type: "number", min: "0.000001", step: "any" },
      { key: "effectiveDate", label: "Effective Date", type: "date" },
    ],
  },
};

const initialCatalogs: Record<CatalogKey, CatalogRecord[]> = {
  Branch: [
    { id: 1, name: "Main Branch", values: { alias: "MAIN", phone: "", email: "" }, status: "Active" },
    { id: 2, name: "Branch A", values: { alias: "BR-A", phone: "", email: "" }, status: "Active" },
  ],
  "Godown Group": [
    { id: 1, name: "General", values: {}, status: "Active" },
    { id: 2, name: "Retail Stores", values: {}, status: "Active" },
  ],
  "Godown / StockPoint": [
    { id: 1, name: "Main Godown", values: { group: "General", branch: "Main Branch" }, status: "Active" },
  ],
  "Salesman Group": [
    { id: 1, name: "General Sales", values: { secondName: "", printName: "" }, status: "Active" },
  ],
  "Sales Executive": [
    { id: 1, name: "Direct", code: "0", values: { phone: "", email: "", group: "General Sales" }, status: "Active" },
  ],
  "Cost Center Groups": [
    { id: 1, name: "General", values: { secondName: "", printName: "" }, status: "Active" },
  ],
  "Cost Centers": [
    { id: 1, name: "Main Office", code: "CC-001", values: { group: "General" }, status: "Active" },
  ],
  Currency: [
    { id: 1, name: "Saudi Riyal", code: "SAR", values: { symbol: "SAR", decimalPlaces: "2" }, status: "Active" },
    { id: 2, name: "US Dollar", code: "USD", values: { symbol: "$", decimalPlaces: "2" }, status: "Active" },
    { id: 3, name: "Euro", code: "EUR", values: { symbol: "€", decimalPlaces: "2" }, status: "Active" },
  ],
  "Currency Conversion": [],
};

export function isReferenceMasterSection(section: string): section is CatalogKey {
  return Object.prototype.hasOwnProperty.call(catalogConfigs, section);
}

export default function ReferenceMasterPage({ section }: { section: CatalogKey }) {
  const config = catalogConfigs[section];
  const [catalogs, setCatalogs] = useState(initialCatalogs);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState<{ key: string; ascending: boolean }>({ key: "name", ascending: true });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const records = catalogs[section];
  const tableFields = config.tableFieldKeys
    ? config.fields.filter((field) => config.tableFieldKeys?.includes(field.key))
    : config.fields;

  const columns = [
    ...(config.showId ? [{ key: "id", label: "ID" }] : []),
    ...(config.codeLabel ? [{ key: "code", label: config.codeLabel }] : []),
    ...(config.showName === false ? [] : [{ key: "name", label: config.nameLabel }]),
    ...tableFields.map((field) => ({ key: field.key, label: field.tableLabel ?? field.label })),
    { key: "status", label: "Status" },
  ];

  const filteredRecords = useMemo(() => records
    .filter((record) => `${record.id} ${record.name} ${record.code ?? ""} ${Object.values(record.values).join(" ")}`.toLowerCase().includes(search.toLowerCase()))
    .filter((record) => status === "All" || record.status === status)
    .sort((a, b) => {
      const getValue = (record: CatalogRecord) => sort.key === "id"
        ? record.id
        : sort.key === "name"
          ? record.name
          : sort.key === "code"
            ? record.code ?? ""
            : sort.key === "status"
              ? record.status
              : record.values[sort.key] ?? "";
      const aValue = getValue(a);
      const bValue = getValue(b);
      const comparison = typeof aValue === "number" && typeof bValue === "number"
        ? aValue - bValue
        : String(aValue).localeCompare(String(bValue), undefined, { numeric: true, sensitivity: "base" });
      return sort.ascending ? comparison : -comparison;
    }), [records, search, sort, status]);

  const openForm = (record?: CatalogRecord) => {
    setEditingId(record?.id ?? null);
    setName(record?.name ?? "");
    setCode(record?.code ?? "");
    setValues(record ? { ...record.values } : {});
    setFormOpen(true);
    setMenuId(null);
  };

  const saveRecord = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = config.showName === false
      ? [values.fromCurrency, values.toCurrency].filter(Boolean).join(" to ")
      : name.trim();
    const trimmedCode = code.trim();
    if (!trimmedName || (config.codeLabel && !trimmedCode)) return;
    const nextRecord = {
      name: trimmedName,
      ...(config.codeLabel ? { code: trimmedCode } : {}),
      values: { ...values },
    };
    setCatalogs((current) => ({
      ...current,
      [section]: editingId === null
        ? [{ id: Math.max(...current[section].map((record) => record.id), 0) + 1, ...nextRecord, status: "Active" }, ...current[section]]
        : current[section].map((record) => record.id === editingId ? { ...record, ...nextRecord } : record),
    }));
    setFormOpen(false);
  };

  const cellValue = (record: CatalogRecord, key: string) => {
    if (key === "id") return record.id;
    if (key === "name") return record.name;
    if (key === "code") return record.code || "—";
    if (key === "status") return record.status;
    const field = config.fields.find((item) => item.key === key);
    if (field?.optionsFrom && record.values[key]) {
      const relatedRecord = catalogs[field.optionsFrom].find((item) => item.name === record.values[key]);
      if (relatedRecord) {
        if (field.relationDisplay === "id") return relatedRecord.id;
        if (field.relationDisplay === "code") return relatedRecord.code ?? relatedRecord.name;
      }
    }
    return record.values[key] || "—";
  };

  return <main className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1600px] flex-col gap-5 bg-[#e8eaee] p-4 sm:p-6 xl:p-7">
    <div className="border-b border-slate-300 pb-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">{config.category}</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#275f99]">{config.title} Master</h1>
    </div>

    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="flex items-center gap-2 text-[17px] font-semibold text-slate-800"><Filter size={20} /> Filters</div>
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-400 md:max-w-[350px]">
          <Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search by ${config.searchLabel ?? config.nameLabel.toLowerCase()}...`} className="min-w-0 flex-1 bg-transparent text-slate-700 outline-none placeholder:text-slate-400" />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[176px]">
            <span className="whitespace-nowrap">Status:</span><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="w-full bg-transparent text-slate-700 outline-none"><option>All</option><option>Active</option><option>Inactive</option></select><ChevronDown size={15} />
          </label>
          <button onClick={() => openForm()} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2360a8] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1d518f]"><Plus size={17} /> Add {config.title}</button>
        </div>
      </div>
    </section>

    <section className="min-h-[420px] flex-1 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_2px_6px_rgba(15,23,42,0.06)]">
      <div className="h-full overflow-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-[13px] text-slate-800">
          <thead className="sticky top-0 z-[1]"><tr className="bg-[#e9edf2] text-[11px] font-bold uppercase text-slate-800">
            {columns.map(({ label, key }) => <th key={key} className="border border-slate-300 px-2 py-2 sm:px-3"><button type="button" onClick={() => setSort((current) => ({ key, ascending: current.key === key ? !current.ascending : true }))} className="inline-flex items-center gap-1.5 hover:text-blue-700">{label}<ArrowDownUp size={12} /></button></th>)}
            <th className="w-10 border border-slate-300 px-2 py-2" />
          </tr></thead>
          <tbody>{filteredRecords.map((record) => <tr key={record.id} className="odd:bg-white even:bg-[#f1f2f4] hover:bg-teal-50/60">
            {columns.map(({ key }) => <td key={key} className="border border-slate-300 px-2 py-1.5 sm:px-3"><span className={key === "status" && record.status === "Active" ? "text-emerald-700" : ""}>{cellValue(record, key)}</span></td>)}
            <td className="relative border border-slate-300 px-2 py-1 text-center">
              <button aria-label={`Actions for ${record.name}`} aria-expanded={menuId === record.id} onClick={() => setMenuId((current) => current === record.id ? null : record.id)} className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"><MoreVertical size={17} /></button>
              {menuId === record.id && <div className="absolute right-8 top-1 z-10 w-32 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-lg">
                <button onClick={() => openForm(record)} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">Edit</button>
                <button onClick={() => { setCatalogs((current) => ({ ...current, [section]: current[section].map((row) => row.id === record.id ? { ...row, status: row.status === "Active" ? "Inactive" : "Active" } : row) })); setMenuId(null); }} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">{record.status === "Active" ? "Deactivate" : "Activate"}</button>
              </div>}
            </td>
          </tr>)}</tbody>
        </table>
        {filteredRecords.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No records match your filters.</p>}
      </div>
    </section>

    {formOpen && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
      <form onSubmit={saveRecord} className="my-auto w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-teal-700">{config.category}</p><h2 className="mt-1 text-xl font-bold text-slate-900">{editingId === null ? `Add ${config.title}` : `Edit ${config.title}`}</h2></div><button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {config.codeLabel && <label className="text-xs font-semibold text-slate-700">{config.codeLabel}<input required value={code} onChange={(event) => setCode(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>}
          {config.showName !== false && <label className="text-xs font-semibold text-slate-700">{config.nameLabel}<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>}
          {config.fields.map((field) => {
            const options = field.optionsFrom
              ? catalogs[field.optionsFrom].filter((record) => record.status === "Active" || record.name === values[field.key]).map((record) => record.name)
              : [];
            return <label key={field.key} className="text-xs font-semibold text-slate-700">{field.label}
              {field.type === "select" ? <select required={field.required !== false} value={values[field.key] ?? ""} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"><option value="">Select {field.label.toLowerCase()}</option>{options.map((option) => <option key={option}>{option}</option>)}</select>
                : <input required={field.required !== false} type={field.type ?? "text"} min={field.type === "number" ? field.min ?? "0" : undefined} step={field.type === "number" ? field.step ?? "any" : undefined} value={values[field.key] ?? ""} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" />}
            </label>;
          })}
        </div>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-lg bg-[#2360a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1d518f]">{editingId === null ? "Save" : "Save changes"}</button></div>
      </form>
    </div>}
  </main>;
}
