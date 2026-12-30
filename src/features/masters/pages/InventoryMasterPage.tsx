import { useMemo, useState } from "react";
import { ArrowDownUp, ChevronDown, Filter, MoreVertical, Plus, Search, X } from "lucide-react";

type FieldDefinition = {
  key: string;
  label: string;
  type?: "number" | "select" | "text";
  options?: string[];
};

type InventoryRecord = {
  id: number;
  name: string;
  code: string;
  values: Record<string, string>;
  status: "Active" | "Inactive";
};

type InventoryConfig = {
  name: string;
  nameLabel: string;
  codeLabel: string;
  fields: FieldDefinition[];
  samples: InventoryRecord[];
};

const inventoryConfigs: Record<string, InventoryConfig> = {
  Group: {
    name: "Group", nameLabel: "Group Name", codeLabel: "Group Code", fields: [],
    samples: [
      { id: 28, name: "Watches", code: "8989", values: {}, status: "Active" },
      { id: 27, name: "test-item", code: "11115", values: {}, status: "Active" },
      { id: 26, name: "FOOD", code: "132", values: {}, status: "Active" },
      { id: 25, name: "MINERALS", code: "312", values: {}, status: "Active" },
      { id: 24, name: "BAKERY", code: "213", values: {}, status: "Active" },
      { id: 23, name: "COMPUTER", code: "321", values: {}, status: "Active" },
      { id: 22, name: "APPLIANCES", code: "123", values: {}, status: "Active" },
      { id: 21, name: "GRP-TEST", code: "11114", values: {}, status: "Active" },
      { id: 20, name: "TST-Items", code: "11113", values: {}, status: "Active" },
      { id: 17, name: "itmgrp2", code: "60", values: {}, status: "Active" },
      { id: 1, name: "General", code: "1", values: {}, status: "Active" },
    ],
  },
  Product: {
    name: "Product", nameLabel: "Product Name", codeLabel: "Product Code",
    fields: [
      { key: "group", label: "Group", type: "select", options: ["FOOD", "BAKERY", "COMPUTER", "General"] },
      { key: "unit", label: "Unit of Measure", type: "select", options: ["Piece", "Kilogram", "Box", "Litre"] },
      { key: "brand", label: "Brand" },
      { key: "price", label: "Selling Price", type: "number" },
      { key: "tax", label: "Tax", type: "number" },
    ],
    samples: [
      { id: 1, name: "Basmati Rice 5kg", code: "PRD-001", values: { group: "FOOD", unit: "Kilogram", brand: "General", price: "45.00", tax: "15" }, status: "Active" },
      { id: 2, name: "Chocolate Cake", code: "PRD-002", values: { group: "BAKERY", unit: "Piece", brand: "General", price: "28.00", tax: "15" }, status: "Active" },
      { id: 3, name: "Wireless Mouse", code: "PRD-003", values: { group: "COMPUTER", unit: "Piece", brand: "TechPro", price: "65.00", tax: "15" }, status: "Active" },
    ],
  },
  "Unit of Measure": {
    name: "Unit of Measure", nameLabel: "Unit Name", codeLabel: "Unit Code",
    fields: [{ key: "abbreviation", label: "Abbreviation" }, { key: "precision", label: "Decimal Precision", type: "number" }],
    samples: [
      { id: 1, name: "Piece", code: "PCS", values: { abbreviation: "pc", precision: "0" }, status: "Active" },
      { id: 2, name: "Kilogram", code: "KG", values: { abbreviation: "kg", precision: "3" }, status: "Active" },
      { id: 3, name: "Litre", code: "LTR", values: { abbreviation: "L", precision: "3" }, status: "Active" },
      { id: 4, name: "Box", code: "BOX", values: { abbreviation: "box", precision: "0" }, status: "Active" },
    ],
  },
  "Unit Conversion": {
    name: "Unit Conversion", nameLabel: "Conversion Name", codeLabel: "Conversion Code",
    fields: [
      { key: "fromUnit", label: "From Unit", type: "select", options: ["Piece", "Kilogram", "Gram", "Litre", "Box"] },
      { key: "toUnit", label: "To Unit", type: "select", options: ["Piece", "Kilogram", "Gram", "Litre", "Box"] },
      { key: "factor", label: "Conversion Factor", type: "number" },
    ],
    samples: [
      { id: 1, name: "Box to Piece", code: "UC-001", values: { fromUnit: "Box", toUnit: "Piece", factor: "12" }, status: "Active" },
      { id: 2, name: "Kilogram to Gram", code: "UC-002", values: { fromUnit: "Kilogram", toUnit: "Gram", factor: "1000" }, status: "Active" },
    ],
  },
  "Size/Category": {
    name: "Size/Category", nameLabel: "Size / Category", codeLabel: "Code",
    fields: [
      { key: "type", label: "Type", type: "select", options: ["Size", "Category"] },
      { key: "description", label: "Description" },
    ],
    samples: [
      { id: 1, name: "Small", code: "S", values: { type: "Size", description: "Small size" }, status: "Active" },
      { id: 2, name: "Medium", code: "M", values: { type: "Size", description: "Medium size" }, status: "Active" },
      { id: 3, name: "Large", code: "L", values: { type: "Size", description: "Large size" }, status: "Active" },
      { id: 4, name: "General", code: "CAT-001", values: { type: "Category", description: "Standard category" }, status: "Active" },
    ],
  },
  "Tax Master": {
    name: "Tax Master", nameLabel: "Tax Name", codeLabel: "Tax Code",
    fields: [
      { key: "rate", label: "Tax Rate (%)", type: "number" },
      { key: "taxType", label: "Tax Type", type: "select", options: ["Inclusive", "Exclusive"] },
      { key: "description", label: "Description" },
    ],
    samples: [
      { id: 1, name: "VAT 15%", code: "VAT15", values: { rate: "15", taxType: "Exclusive", description: "Standard VAT rate" }, status: "Active" },
      { id: 2, name: "Zero Rated", code: "VAT0", values: { rate: "0", taxType: "Exclusive", description: "Zero-rated goods" }, status: "Active" },
    ],
  },
  "Bill Of Material": {
    name: "Bill Of Material", nameLabel: "BOM Name", codeLabel: "BOM Code",
    fields: [
      { key: "product", label: "Finished Product" },
      { key: "component", label: "Component / Material" },
      { key: "quantity", label: "Component Quantity", type: "number" },
      { key: "unit", label: "Unit of Measure" },
    ],
    samples: [
      { id: 1, name: "Cake - Standard", code: "BOM-001", values: { product: "Chocolate Cake", component: "Cake Base", quantity: "1", unit: "Piece" }, status: "Active" },
      { id: 2, name: "Cake - Standard", code: "BOM-002", values: { product: "Chocolate Cake", component: "Chocolate", quantity: "0.25", unit: "Kilogram" }, status: "Active" },
    ],
  },
  "Price Category": {
    name: "Price Category", nameLabel: "Price Category", codeLabel: "Code",
    fields: [
      { key: "priceType", label: "Price Type", type: "select", options: ["Retail", "Wholesale", "Special"] },
      { key: "description", label: "Description" },
    ],
    samples: [
      { id: 1, name: "Retail", code: "PRICE-01", values: { priceType: "Retail", description: "Standard retail pricing" }, status: "Active" },
      { id: 2, name: "Wholesale", code: "PRICE-02", values: { priceType: "Wholesale", description: "Bulk purchase pricing" }, status: "Active" },
    ],
  },
  "Brand Master": {
    name: "Brand Master", nameLabel: "Brand Name", codeLabel: "Brand Code",
    fields: [{ key: "origin", label: "Origin" }, { key: "description", label: "Description" }],
    samples: [
      { id: 1, name: "General", code: "BR-001", values: { origin: "Local", description: "General brand" }, status: "Active" },
      { id: 2, name: "TechPro", code: "BR-002", values: { origin: "International", description: "Technology products" }, status: "Active" },
    ],
  },
};

const inventorySections = Object.keys(inventoryConfigs);

export default function InventoryMasterPage({ section }: { section: string }) {
  const config = inventoryConfigs[section] ?? inventoryConfigs.Group;
  const [records, setRecords] = useState(config.samples);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState<{ key: string; ascending: boolean }>({ key: "name", ascending: true });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: config.nameLabel },
    { key: "code", label: config.codeLabel },
    ...config.fields.map((field) => ({ key: field.key, label: field.label })),
    { key: "status", label: "Status" },
  ];

  const filteredRecords = useMemo(() => records
    .filter((record) => `${record.id} ${record.name} ${record.code} ${Object.values(record.values).join(" ")}`.toLowerCase().includes(search.toLowerCase()))
    .filter((record) => status === "All" || record.status === status)
    .sort((a, b) => {
      const aValue = sort.key === "id" ? a.id : sort.key === "name" ? a.name : sort.key === "code" ? a.code : sort.key === "status" ? a.status : a.values[sort.key] ?? "";
      const bValue = sort.key === "id" ? b.id : sort.key === "name" ? b.name : sort.key === "code" ? b.code : sort.key === "status" ? b.status : b.values[sort.key] ?? "";
      const numericA = Number(aValue);
      const numericB = Number(bValue);
      const comparison = String(aValue).trim() !== "" && String(bValue).trim() !== "" && Number.isFinite(numericA) && Number.isFinite(numericB)
        ? numericA - numericB
        : String(aValue).localeCompare(String(bValue), undefined, { numeric: true, sensitivity: "base" });
      return sort.ascending ? comparison : -comparison;
    }), [records, search, sort, status]);

  const openForm = (record?: InventoryRecord) => {
    setEditingId(record?.id ?? null);
    setName(record?.name ?? "");
    setCode(record?.code ?? "");
    setValues(record ? { ...record.values } : {});
    setFormOpen(true);
    setMenuId(null);
  };

  const saveRecord = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim();
    if (!trimmedName || !trimmedCode) return;
    if (editingId !== null) {
      setRecords((current) => current.map((record) => record.id === editingId
        ? { ...record, name: trimmedName, code: trimmedCode, values: { ...values } }
        : record));
    } else {
      setRecords((current) => [{ id: Math.max(...current.map((record) => record.id), 0) + 1, name: trimmedName, code: trimmedCode, values: { ...values }, status: "Active" }, ...current]);
    }
    setFormOpen(false);
  };

  return <main className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1600px] flex-col gap-5 bg-[#e8eaee] p-4 sm:p-6 xl:p-7">
    <div className="border-b border-slate-300 pb-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Inventory Master</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#275f99]">{config.name === "Group" ? "Item Group Master" : config.name}</h1>
    </div>

    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="flex items-center gap-2 text-[17px] font-semibold text-slate-800"><Filter size={20} /> Filters</div>
      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-400 md:max-w-[350px]">
          <Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search by ${config.nameLabel.toLowerCase()}...`} className="min-w-0 flex-1 bg-transparent text-slate-700 outline-none placeholder:text-slate-400" />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-500 sm:w-[176px]">
            <span className="whitespace-nowrap">Status:</span><select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} className="w-full bg-transparent text-slate-700 outline-none"><option>All</option><option>Active</option><option>Inactive</option></select><ChevronDown size={15} />
          </label>
          <button onClick={() => openForm()} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2360a8] px-4 text-sm font-semibold text-white shadow-sm hover:bg-[#1d518f]"><Plus size={17} /> Add {config.name === "Group" ? "Item Group" : config.name}</button>
        </div>
      </div>
    </section>

    <section className="min-h-[420px] flex-1 rounded-xl border border-slate-200 bg-white p-3 shadow-[0_2px_6px_rgba(15,23,42,0.06)] sm:p-3">
      <div className="h-full overflow-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-[13px] text-slate-800">
          <thead className="sticky top-0 z-[1]"><tr className="bg-[#e9edf2] text-[11px] font-bold uppercase text-slate-800">
            {columns.map(({ label, key }) => <th key={key} className="border border-slate-300 px-2 py-2 sm:px-3"><button type="button" onClick={() => setSort((current) => ({ key, ascending: current.key === key ? !current.ascending : true }))} className="inline-flex items-center gap-1.5 hover:text-blue-700">{label}<ArrowDownUp size={12} /></button></th>)}
            <th className="w-10 border border-slate-300 px-2 py-2" />
          </tr></thead>
          <tbody>{filteredRecords.map((record) => <tr key={record.id} className="odd:bg-white even:bg-[#f1f2f4] hover:bg-teal-50/60">
            <td className="border border-slate-300 px-2 py-1.5 sm:px-3">{record.id}</td>
            <td className="border border-slate-300 px-2 py-1.5 sm:px-3">{record.name}</td>
            <td className="border border-slate-300 px-2 py-1.5 sm:px-3">{record.code}</td>
            {config.fields.map((field) => <td key={field.key} className="border border-slate-300 px-2 py-1.5 sm:px-3">{record.values[field.key] || "—"}</td>)}
            <td className="border border-slate-300 px-2 py-1.5 sm:px-3"><span className={record.status === "Active" ? "text-emerald-700" : "text-slate-500"}>{record.status}</span></td>
            <td className="relative border border-slate-300 px-2 py-1 text-center">
              <button aria-label={`Actions for ${record.name}`} aria-expanded={menuId === record.id} onClick={() => setMenuId((current) => current === record.id ? null : record.id)} className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"><MoreVertical size={17} /></button>
              {menuId === record.id && <div className="absolute right-8 top-1 z-10 w-32 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-lg">
                <button onClick={() => openForm(record)} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">Edit</button>
                <button onClick={() => { setRecords((current) => current.map((row) => row.id === record.id ? { ...row, status: row.status === "Active" ? "Inactive" : "Active" } : row)); setMenuId(null); }} className="block w-full rounded px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">{record.status === "Active" ? "Deactivate" : "Activate"}</button>
              </div>}
            </td>
          </tr>)}</tbody>
        </table>
        {filteredRecords.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No records match your filters.</p>}
      </div>
    </section>

    {formOpen && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
      <form onSubmit={saveRecord} className="my-auto w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-teal-700">Inventory Master</p><h2 className="mt-1 text-xl font-bold text-slate-900">{editingId === null ? `Add ${config.name}` : `Edit ${config.name}`}</h2></div><button type="button" onClick={() => setFormOpen(false)} aria-label="Close form" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-700">{config.nameLabel}<input required value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          <label className="text-xs font-semibold text-slate-700">{config.codeLabel}<input required value={code} onChange={(event) => setCode(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" /></label>
          {config.fields.map((field) => <label key={field.key} className="text-xs font-semibold text-slate-700">{field.label}
            {field.type === "select" ? <select required value={values[field.key] ?? ""} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"><option value="">Select {field.label.toLowerCase()}</option>{field.options?.map((option) => <option key={option}>{option}</option>)}</select>
              : <input required={field.type === "number"} type={field.type === "number" ? "number" : "text"} min={field.type === "number" ? "0" : undefined} step={field.type === "number" ? "any" : undefined} value={values[field.key] ?? ""} onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" />}
          </label>)}
        </div>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-lg bg-[#2360a8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1d518f]">{editingId === null ? "Save" : "Save changes"}</button></div>
      </form>
    </div>}
  </main>;
}

export { inventorySections };
