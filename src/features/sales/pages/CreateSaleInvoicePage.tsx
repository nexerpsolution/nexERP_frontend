import { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  FileText,
  ImagePlus,
  Plus,
  Printer,
  Trash2,
  X,
} from "lucide-react";

export type SaleInvoiceResult = {
  date: string;
  invoice: string;
  account: string;
  payment: "Cash" | "Credit";
  total: number;
  balance: number;
  status: "NOT_CLEARED" | "NOT_REPORTED";
};

type InvoiceItem = {
  id: number;
  name: string;
  unit: string;
  quantity: number;
  price: number;
  discount: number;
  taxRate: number;
};

type Charge = { id: number; particulars: string; amount: number };

const products = [
  { name: "Chicken Biryani", unit: "Plate", price: 28 },
  { name: "Mutton Biryani", unit: "Plate", price: 38 },
  { name: "Grilled Chicken", unit: "Piece", price: 22 },
  { name: "Fresh Juice", unit: "Glass", price: 8 },
  { name: "Bottled Water", unit: "Bottle", price: 2 },
  { name: "Catering Service", unit: "Person", price: 45 },
];

const inputClass =
  "h-9 w-full rounded-md border border-[#d6d9de] bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100";
const fieldLabelClass = "mb-1 block text-xs font-medium text-slate-500";
const floatingFieldLabelClass =
  "absolute -top-1.5 left-2 z-10 bg-[#f1f2f4] px-1 text-[11px] font-medium text-slate-500";
const formatAmount = (amount: number) =>
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

function createItem(id: number): InvoiceItem {
  return {
    id,
    name: "",
    unit: "Unit",
    quantity: 0,
    price: 0,
    discount: 0,
    taxRate: 15,
  };
}

function NumericField({
  value,
  onChange,
  label,
  min = 0,
  step = "any",
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  min?: number;
  step?: number | "any";
}) {
  return (
    <input
      aria-label={label}
      type="number"
      min={min}
      step={step}
      value={value}
      onChange={(event) =>
        onChange(Math.max(min, Number(event.target.value) || 0))
      }
      className="h-8 w-full min-w-[72px] rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
    />
  );
}

export default function CreateSaleInvoicePage({
  invoiceNumber,
  onClose,
  onSave,
}: {
  invoiceNumber: string;
  onClose: () => void;
  onSave: (invoice: SaleInvoiceResult) => void;
}) {
  const [paymentType, setPaymentType] = useState<"Cash" | "Credit">("Cash");
  const [account, setAccount] = useState("");
  const [phone, setPhone] = useState("");
  const [trn, setTrn] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [branch, setBranch] = useState("");
  const [taxType, setTaxType] = useState("VAT 15%");
  const [billingAddress, setBillingAddress] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [priceType, setPriceType] = useState("Retail Price");
  const [customerType, setCustomerType] = useState("B2B");
  const [receivedAmount, setReceivedAmount] = useState(0);
  const [invoiceDiscount, setInvoiceDiscount] = useState(0);
  const [roundOff, setRoundOff] = useState(0);
  const [narration, setNarration] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([
    createItem(1),
    createItem(2),
    createItem(3),
    createItem(4),
  ]);
  const [charges, setCharges] = useState<Charge[]>([
    { id: 1, particulars: "", amount: 0 },
    { id: 2, particulars: "", amount: 0 },
    { id: 3, particulars: "", amount: 0 },
    { id: 4, particulars: "", amount: 0 },
  ]);
  const [error, setError] = useState("");

  const itemTotals = useMemo(() => {
    const rawRows = items.map((item) => {
      const amount = item.quantity * item.price;
      const discount = (amount * item.discount) / 100;
      return {
        amount,
        discount,
        taxable: Math.max(0, amount - discount),
        taxRate: item.taxRate,
      };
    });
    const subtotal = rawRows.reduce((sum, item) => sum + item.taxable, 0);
    const invoiceDiscountAmount = Math.min(invoiceDiscount, subtotal);
    return rawRows.map((item) => {
      const taxable = Math.max(
        0,
        item.taxable -
          (subtotal ? (invoiceDiscountAmount * item.taxable) / subtotal : 0),
      );
      const tax = (taxable * item.taxRate) / 100;
      return { ...item, taxable, tax, total: taxable + tax };
    });
  }, [invoiceDiscount, items]);
  const totals = useMemo(() => {
    const amount = itemTotals.reduce((sum, item) => sum + item.amount, 0);
    const lineDiscount = itemTotals.reduce(
      (sum, item) => sum + item.discount,
      0,
    );
    const taxable = itemTotals.reduce((sum, item) => sum + item.taxable, 0);
    const tax = itemTotals.reduce((sum, item) => sum + item.tax, 0);
    const chargeTotal = charges.reduce((sum, charge) => sum + charge.amount, 0);
    const grandTotal = Math.max(
      0,
      amount - lineDiscount - invoiceDiscount + tax + chargeTotal + roundOff,
    );
    return { amount, lineDiscount, taxable, tax, chargeTotal, grandTotal };
  }, [charges, invoiceDiscount, itemTotals, roundOff]);
  const balance = Math.max(0, totals.grandTotal - receivedAmount);

  const updateItem = (id: number, patch: Partial<InvoiceItem>) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const updateCharge = (id: number, patch: Partial<Charge>) => {
    setCharges((current) =>
      current.map((charge) =>
        charge.id === id ? { ...charge, ...patch } : charge,
      ),
    );
  };

  const saveInvoice = (print: boolean) => {
    if (!account.trim()) {
      setError("Select or enter a customer before saving this invoice.");
      return;
    }
    if (!items.some((item) => item.name && item.quantity > 0)) {
      setError("Add at least one item with a quantity greater than zero.");
      return;
    }
    if (receivedAmount > totals.grandTotal) {
      setError("Received amount cannot be greater than the invoice amount.");
      return;
    }
    setError("");
    if (print) window.print();
    const [year, month, day] = invoiceDate.split("-");
    onSave({
      date: `${day}-${month}-${year}`,
      invoice: invoiceNumber,
      account: account.trim(),
      payment: paymentType,
      total: totals.grandTotal,
      balance,
      status: "NOT_CLEARED",
    });
  };

  const clearAll = () => {
    setPaymentType("Cash");
    setAccount("");
    setPhone("");
    setTrn("");
    setInvoiceDate(today());
    setBranch("");
    setTaxType("VAT 15%");
    setBillingAddress("");
    setShippingAddress("");
    setPriceType("Retail Price");
    setCustomerType("B2B");
    setReceivedAmount(0);
    setInvoiceDiscount(0);
    setRoundOff(0);
    setNarration("");
    setItems([createItem(1), createItem(2), createItem(3), createItem(4)]);
    setCharges([
      { id: 1, particulars: "", amount: 0 },
      { id: 2, particulars: "", amount: 0 },
      { id: 3, particulars: "", amount: 0 },
      { id: 4, particulars: "", amount: 0 },
    ]);
    setError("");
  };

  const handleUpload = (file: File | undefined, field: string) => {
    if (file && file.size > 5 * 1024 * 1024) {
      setError(`${field} must be 5 MB or smaller.`);
    } else if (file) {
      setError("");
    }
  };

  return (
    <main className="sale-invoice-page fixed inset-0 z-40 min-h-screen w-full overflow-y-auto bg-[#f1f2f4]">
      <header className="flex min-h-[70px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-5">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
            Create Sale Invoice
          </h1>
          <div className="invoice-no-print flex items-center gap-3">
            <span
              className={`text-sm font-semibold ${paymentType === "Credit" ? "text-blue-700" : "text-slate-400"}`}
            >
              Credit
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={paymentType === "Cash"}
              aria-label="Switch between credit and cash"
              onClick={() =>
                setPaymentType((current) =>
                  current === "Cash" ? "Credit" : "Cash",
                )
              }
              className={`relative h-6 w-11 rounded-full transition ${paymentType === "Cash" ? "bg-[#2360a8]" : "bg-slate-300"}`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${paymentType === "Cash" ? "left-6" : "left-1"}`}
              />
            </button>
            <span
              className={`text-sm font-semibold ${paymentType === "Cash" ? "text-blue-700" : "text-slate-400"}`}
            >
              Cash
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close invoice"
          className="invoice-no-print grid h-9 w-9 shrink-0 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <X size={18} />
        </button>
      </header>

      <section className="space-y-3 px-4 pb-20 pt-3 sm:px-5 sm:pt-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-12">
          <label className="relative block pt-1.5 xl:col-span-2">
            <span className={floatingFieldLabelClass}>Invoice No</span>
            <input
              value={invoiceNumber}
              readOnly
              className={`${inputClass} bg-white font-semibold`}
            />
          </label>
          <label className="relative block pt-1.5 xl:col-span-3">
            <span className={floatingFieldLabelClass}>
              Account / Customer <span className="text-rose-500">*</span>
            </span>
            <input
              list="invoice-customers"
              value={account}
              onChange={(event) => setAccount(event.target.value)}
              placeholder="Select Account"
              className={inputClass}
            />
            <datalist id="invoice-customers">
              <option value="Customer A" />
              <option value="Walk-in Customer" />
              <option value="Prince Catering" />
            </datalist>
          </label>
          <label className="relative block pt-1.5 xl:col-span-2">
            <span className={floatingFieldLabelClass}>Phone No</span>
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Phone No"
              className={inputClass}
            />
          </label>
          <label className="relative block pt-1.5 xl:col-span-2">
            <span className={floatingFieldLabelClass}>TRN</span>
            <input
              value={trn}
              onChange={(event) => setTrn(event.target.value)}
              placeholder="TRN"
              className={inputClass}
            />
          </label>
          <label className="relative block pt-1.5 xl:col-span-3">
            <span className={floatingFieldLabelClass}>Date</span>
            <span className="relative block">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-3 text-slate-400"
              />
              <input
                type="date"
                value={invoiceDate}
                onChange={(event) => setInvoiceDate(event.target.value)}
                className={`${inputClass} pl-9`}
              />
            </span>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(14,minmax(0,1fr))]">
          <label className="relative block pt-1.5 xl:col-span-3">
            <span className={floatingFieldLabelClass}>Billing Address</span>
            <textarea
              rows={3}
              value={billingAddress}
              onChange={(event) => setBillingAddress(event.target.value)}
              placeholder="Billing Address"
              className="min-h-[88px] w-full resize-y rounded-md border border-[#d6d9de] bg-white px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="relative block pt-1.5 xl:col-span-3">
            <span className={floatingFieldLabelClass}>Shipping Address</span>
            <textarea
              rows={3}
              value={shippingAddress}
              onChange={(event) => setShippingAddress(event.target.value)}
              placeholder="Shipping Address"
              className="min-h-[88px] w-full resize-y rounded-md border border-[#d6d9de] bg-white px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="invoice-no-print flex min-h-[88px] cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-white px-3 py-3 text-center transition hover:border-blue-400 hover:bg-blue-50/40 xl:col-span-3">
            <ImagePlus size={19} className="text-blue-600" />
            <span className="mt-1 text-sm font-semibold text-slate-700">
              Upload image up to 5MB
            </span>
            <span className="text-xs text-slate-400">PNG, JPG</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={(event) =>
                handleUpload(event.target.files?.[0], "Image")
              }
            />
          </label>
          <label className="invoice-no-print flex min-h-[88px] cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-slate-300 bg-white px-3 py-3 text-center transition hover:border-blue-400 hover:bg-blue-50/40 xl:col-span-3">
            <FileText size={19} className="text-blue-600" />
            <span className="mt-1 text-sm font-semibold text-slate-700">
              Upload Document up to 5MB
            </span>
            <span className="text-xs text-slate-400">PDF, Word, Excel</span>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx"
              className="sr-only"
              onChange={(event) =>
                handleUpload(event.target.files?.[0], "Document")
              }
            />
          </label>
          <div className="flex flex-col justify-between gap-2 xl:col-span-2">
            <label className="relative block">
              <span className="sr-only">Branch</span>
              <select
                value={branch}
                onChange={(event) => setBranch(event.target.value)}
                className={`${inputClass} appearance-none pr-9 text-slate-500`}
              >
                <option value="">Select Branch</option>
                <option>Main Branch</option>
                <option>Warehouse</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-2.5 text-slate-400"
              />
            </label>
            <label className="relative block">
              <span className="sr-only">Tax</span>
              <select
                value={taxType}
                onChange={(event) => {
                  setTaxType(event.target.value);
                  setItems((current) =>
                    current.map((item) => ({
                      ...item,
                      taxRate: event.target.value === "No Tax" ? 0 : 15,
                    })),
                  );
                }}
                className={`${inputClass} appearance-none pr-9`}
              >
                <option value="VAT 15%">VAT</option>
                <option>No Tax</option>
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-2.5 text-slate-400"
              />
            </label>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[1120px] border-collapse text-left text-xs text-slate-700">
            <thead className="bg-[#1e55aa] text-white">
              <tr className="text-[11px] uppercase tracking-wide">
                <th
                  rowSpan={2}
                  className="border-r border-white/20 px-2 py-2 text-center"
                >
                  No
                </th>
                <th rowSpan={2} className="border-r border-white/20 px-2 py-2">
                  Item Name
                </th>
                <th rowSpan={2} className="border-r border-white/20 px-2 py-2">
                  Unit
                </th>
                <th rowSpan={2} className="border-r border-white/20 px-2 py-2">
                  Qty
                </th>
                <th rowSpan={2} className="border-r border-white/20 px-2 py-2">
                  Price (before tax)
                </th>
                <th rowSpan={2} className="border-r border-white/20 px-2 py-2">
                  Amount
                </th>
                <th
                  colSpan={2}
                  className="border-r border-white/20 px-2 py-1 text-center"
                >
                  Discount
                </th>
                <th rowSpan={2} className="border-r border-white/20 px-2 py-2">
                  Taxable
                </th>
                <th
                  colSpan={2}
                  className="border-r border-white/20 px-2 py-1 text-center"
                >
                  Tax
                </th>
                <th rowSpan={2} className="px-2 py-2 text-right">
                  Total
                </th>
                <th rowSpan={2} className="invoice-no-print px-1 py-2" />
              </tr>
              <tr className="text-[10px]">
                <th className="border-r border-t border-white/20 px-3 py-1 text-center">
                  %
                </th>
                <th className="border-r border-t border-white/20 px-3 py-1 text-right">
                  Amount
                </th>
                <th className="border-r border-t border-white/20 px-3 py-1 text-center">
                  %
                </th>
                <th className="border-r border-t border-white/20 px-3 py-1 text-right">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const itemTotal = itemTotals[index];
                return (
                  <tr
                    key={item.id}
                    className="border-t border-slate-200 odd:bg-white even:bg-slate-50/70"
                  >
                    <td className="px-2 py-1 text-center">{index + 1}</td>
                    <td className="min-w-[180px] px-1 py-1">
                      <input
                        list="invoice-products"
                        aria-label={`Item ${index + 1} name`}
                        value={item.name}
                        onChange={(event) => {
                          const selected = products.find(
                            (product) => product.name === event.target.value,
                          );
                          updateItem(item.id, {
                            name: event.target.value,
                            ...(selected
                              ? { unit: selected.unit, price: selected.price }
                              : {}),
                          });
                        }}
                        placeholder="Search items..."
                        className="h-8 w-full rounded-sm border border-slate-200 bg-white px-2 text-sm outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        aria-label={`Item ${index + 1} unit`}
                        value={item.unit}
                        onChange={(event) =>
                          updateItem(item.id, { unit: event.target.value })
                        }
                        className="h-8 w-16 rounded-sm border border-slate-200 bg-white px-2 outline-none focus:border-blue-400"
                      />
                    </td>
                    <td className="px-1 py-1">
                      <NumericField
                        label={`Item ${index + 1} quantity`}
                        value={item.quantity}
                        onChange={(value) =>
                          updateItem(item.id, { quantity: value })
                        }
                      />
                    </td>
                    <td className="px-1 py-1">
                      <NumericField
                        label={`Item ${index + 1} price`}
                        value={item.price}
                        onChange={(value) =>
                          updateItem(item.id, { price: value })
                        }
                      />
                    </td>
                    <td className="px-2 py-1 text-right tabular-nums">
                      {formatAmount(itemTotal.amount)}
                    </td>
                    <td className="px-1 py-1">
                      <NumericField
                        label={`Item ${index + 1} discount percent`}
                        value={item.discount}
                        onChange={(value) =>
                          updateItem(item.id, {
                            discount: Math.min(100, value),
                          })
                        }
                      />
                    </td>
                    <td className="px-2 py-1 text-right tabular-nums">
                      {formatAmount(itemTotal.discount)}
                    </td>
                    <td className="px-2 py-1 text-right tabular-nums">
                      {formatAmount(itemTotal.taxable)}
                    </td>
                    <td className="px-1 py-1">
                      <NumericField
                        label={`Item ${index + 1} tax percent`}
                        value={item.taxRate}
                        onChange={(value) =>
                          updateItem(item.id, { taxRate: Math.min(100, value) })
                        }
                      />
                    </td>
                    <td className="px-2 py-1 text-right tabular-nums">
                      {formatAmount(itemTotal.tax)}
                    </td>
                    <td className="px-2 py-1 text-right font-semibold tabular-nums">
                      {formatAmount(itemTotal.total)}
                    </td>
                    <td className="invoice-no-print px-1 py-1">
                      <button
                        type="button"
                        aria-label={`Remove item ${index + 1}`}
                        onClick={() =>
                          setItems((current) =>
                            current.filter((entry) => entry.id !== item.id),
                          )
                        }
                        className="rounded-md p-1 text-rose-500 hover:bg-rose-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-[#1e55aa] font-semibold text-white">
              <tr>
                <td colSpan={3} className="px-2 py-2 text-right uppercase">
                  Total
                </td>
                <td className="px-2 py-2">
                  {items.reduce((sum, item) => sum + item.quantity, 0)}
                </td>
                <td />
                <td className="px-2 py-2 text-right">
                  {formatAmount(totals.amount)}
                </td>
                <td />
                <td className="px-2 py-2 text-right">
                  {formatAmount(totals.lineDiscount)}
                </td>
                <td className="px-2 py-2 text-right">
                  {formatAmount(totals.taxable)}
                </td>
                <td />
                <td className="px-2 py-2 text-right">
                  {formatAmount(totals.tax)}
                </td>
                <td className="px-2 py-2 text-right">
                  {formatAmount(
                    totals.amount - totals.lineDiscount + totals.tax,
                  )}
                </td>
                <td className="invoice-no-print px-1">
                  <button
                    type="button"
                    onClick={() =>
                      setItems((current) => [
                        ...current,
                        createItem(
                          Math.max(0, ...current.map((item) => item.id)) + 1,
                        ),
                      ])
                    }
                    aria-label="Add item row"
                    className="grid h-6 w-6 place-items-center rounded text-white hover:bg-white/15"
                  >
                    <Plus size={15} />
                  </button>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <datalist id="invoice-products">
          {products.map((product) => (
            <option key={product.name} value={product.name} />
          ))}
        </datalist>

        <div className="grid gap-4 xl:grid-cols-12">
          <div className="space-y-3 xl:col-span-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white text-sm font-semibold text-[#32669e]">
                Payment
              </div>
              <label>
                <span className={fieldLabelClass}>User</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="Phone number"
                  className={inputClass}
                />
              </label>
              <label>
                <span className="sr-only">Price Type</span>
                <select
                  value={priceType}
                  onChange={(event) => setPriceType(event.target.value)}
                  className={inputClass}
                >
                  <option>Retail Price</option>
                  <option>Wholesale Price</option>
                </select>
              </label>
              <label>
                <span className="sr-only">Customer Type</span>
                <select
                  value={customerType}
                  onChange={(event) => setCustomerType(event.target.value)}
                  className={inputClass}
                >
                  <option>B2C</option>
                  <option>B2B</option>
                </select>
              </label>
              <label>
                <span className={fieldLabelClass}>Received Amount</span>
                <NumericField
                  label="Received amount"
                  value={receivedAmount}
                  onChange={setReceivedAmount}
                />
              </label>
              <label>
                <span className={fieldLabelClass}>Change to Customer</span>
                <input
                  readOnly
                  value={formatAmount(
                    Math.max(0, receivedAmount - totals.grandTotal),
                  )}
                  className={`${inputClass} bg-slate-50`}
                />
              </label>
            </div>
            <label className="block">
              <span className={fieldLabelClass}>Narration</span>
              <textarea
                rows={3}
                value={narration}
                onChange={(event) => setNarration(event.target.value)}
                placeholder="Narration"
                className="min-h-[82px] w-full resize-y rounded-md border border-[#d6d9de] bg-white px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </label>
          </div>

          <section className="overflow-hidden rounded-md border border-slate-300 bg-white xl:col-span-4">
            <div className="grid grid-cols-[1fr_120px_36px] bg-[#1e55aa] px-2 py-2.5 text-[11px] font-semibold uppercase text-white">
              <span>Additional Charges</span>
              <span className="text-right">Amount</span>
              <span />
            </div>
            <div className="divide-y divide-slate-100">
              {charges.map((charge) => (
                <div
                  key={charge.id}
                  className="grid grid-cols-[1fr_120px_36px] items-center gap-1 px-1 py-0.5"
                >
                  <input
                    aria-label="Charge particulars"
                    value={charge.particulars}
                    onChange={(event) =>
                      updateCharge(charge.id, {
                        particulars: event.target.value,
                      })
                    }
                    placeholder="Particulars"
                    className="h-8 min-w-0 border border-slate-200 px-2 text-sm outline-none focus:border-blue-400"
                  />
                  <NumericField
                    label="Charge amount"
                    value={charge.amount}
                    onChange={(value) =>
                      updateCharge(charge.id, { amount: value })
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove charge"
                    onClick={() =>
                      setCharges((current) =>
                        current.filter((entry) => entry.id !== charge.id),
                      )
                    }
                    className="grid h-8 w-8 place-items-center rounded-md text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <div className="p-1.5">
              <button
                type="button"
                onClick={() =>
                  setCharges((current) => [
                    ...current,
                    {
                      id:
                        Math.max(0, ...current.map((charge) => charge.id)) + 1,
                      particulars: "",
                      amount: 0,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-md border border-blue-200 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50"
              >
                <Plus size={14} /> Add Row
              </button>
            </div>
          </section>

          <section className="space-y-2 rounded-md border border-[#a9c5df] bg-[#e4f2ff] p-3 xl:col-span-4">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Amount:</span>
              <strong className="text-[#32669e]">
                {formatAmount(totals.amount)}
              </strong>
            </div>
            <label className="flex items-center justify-between gap-3 text-sm text-slate-600">
              <span>Discount:</span>
              <NumericField
                label="Invoice discount"
                value={invoiceDiscount}
                onChange={setInvoiceDiscount}
              />
            </label>
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Taxable:</span>
              <strong className="text-[#32669e]">
                {formatAmount(Math.max(0, totals.taxable - invoiceDiscount))}
              </strong>
            </div>
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Tax:</span>
              <strong className="text-[#32669e]">
                {formatAmount(totals.tax)}
              </strong>
            </div>
            <label className="flex items-center justify-between gap-3 text-sm text-slate-600">
              <span>Round Off:</span>
              <input
                type="number"
                step="0.01"
                value={roundOff}
                onChange={(event) =>
                  setRoundOff(Number(event.target.value) || 0)
                }
                aria-label="Round off"
                className="h-9 w-28 rounded-md border border-slate-200 bg-white px-3 text-right text-sm outline-none focus:border-blue-400"
              />
            </label>
            <div className="border-t border-[#a9c5df] pt-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold uppercase text-slate-800">
                  Inv. Amount:
                </span>
                <strong className="text-2xl font-bold tabular-nums text-rose-600">
                  {formatAmount(totals.grandTotal)}
                </strong>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>Received: {formatAmount(receivedAmount)}</span>
                <span>Balance: {formatAmount(balance)}</span>
              </div>
            </div>
          </section>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
          >
            {error}
          </p>
        )}
      </section>
      <footer className="invoice-no-print sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-white/95 px-4 py-2.5 shadow-[0_-3px_10px_rgba(15,23,42,0.08)] backdrop-blur sm:px-6">
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600"
        >
          <Trash2 size={15} /> Clear All
        </button>
        <button
          type="button"
          onClick={() => saveInvoice(true)}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-[#2360a8] bg-white px-4 py-2 text-sm font-semibold text-[#2360a8] hover:bg-blue-50"
        >
          <Printer size={15} /> Print &amp; Save
        </button>
        <button
          type="button"
          onClick={() => saveInvoice(false)}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1e55aa] px-4 py-2 text-sm font-semibold text-white hover:bg-[#19488f]"
        >
          <Check size={15} /> Save invoice
        </button>
      </footer>
    </main>
  );
}
