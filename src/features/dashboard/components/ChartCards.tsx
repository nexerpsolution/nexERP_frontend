import { useMemo, type ReactNode } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ChartPoint } from "../api/dashboardApi";

const pieData = [{ name: "Sales", value: 95, color: "#0d9488" }, { name: "Expenses", value: 5, color: "#f59e0b" }];
const money = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_8px_rgba(15,23,42,0.035)] sm:p-5"><h2 className="mb-4 text-sm font-semibold text-slate-800">{title}</h2>{children}</section>;
}

export default function ChartCards({ data }: { data: ChartPoint[] }) {
  const pieLabel = useMemo(() => (props: { percent?: number }) => `${((props.percent ?? 0) * 100).toFixed(0)}%`, []);
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <Panel title="Financial Summary"><div className="h-[245px] w-full"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="48%" innerRadius={0} outerRadius={88} paddingAngle={2} label={pieLabel} labelLine={false}>{pieData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip formatter={(value) => `${value}%`} /><Legend verticalAlign="bottom" iconType="circle" iconSize={8} /></PieChart></ResponsiveContainer></div></Panel>
      <Panel title="Sales Overview"><div className="h-[245px] w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 4" vertical={false} /><XAxis dataKey="name" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} tickFormatter={money} /><Tooltip formatter={(value) => [`SAR ${Number(value).toLocaleString()}`, "Sales"]} cursor={{ fill: "#f1f5f9" }} /><Bar dataKey="sales" fill="#0d9488" radius={[5, 5, 0, 0]} maxBarSize={30} /></BarChart></ResponsiveContainer></div></Panel>
      <Panel title="Financial Activity Over Time"><div className="h-[245px] w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 4" vertical={false} /><XAxis dataKey="name" tickLine={false} axisLine={false} /><YAxis tickLine={false} axisLine={false} tickFormatter={money} /><Tooltip formatter={(value, name) => [`SAR ${Number(value).toLocaleString()}`, String(name)]} /><Legend verticalAlign="bottom" iconType="circle" iconSize={8} /><Line type="monotone" dataKey="purchases" name="Purchases" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} /><Line type="monotone" dataKey="sales" name="Sales" stroke="#0d9488" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} /><Line type="monotone" dataKey="expenses" name="Expenses" stroke="#f97373" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} /></LineChart></ResponsiveContainer></div></Panel>
    </div>
  );
}
