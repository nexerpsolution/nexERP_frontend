import type { ReportPeriod } from "../../../app/store";

export interface DashboardStats {
  receivable: number;
  payable: number;
  cashInHand: number;
  closingStock: number;
  totalSales: number;
  totalPurchase: number;
  totalExpenses: number;
}

export interface ChartPoint {
  name: string;
  sales: number;
  purchases: number;
  expenses: number;
}

const stats: DashboardStats = {
  receivable: 1004,
  payable: 1020,
  cashInHand: 1307.5,
  closingStock: -220,
  totalSales: 12450,
  totalPurchase: 8320,
  totalExpenses: 2180,
};

const dataByPeriod: Record<ReportPeriod, ChartPoint[]> = {
  Daily: [
    { name: "Mon", sales: 420, purchases: 310, expenses: 80 },
    { name: "Tue", sales: 690, purchases: 450, expenses: 110 },
    { name: "Wed", sales: 520, purchases: 290, expenses: 95 },
    { name: "Thu", sales: 840, purchases: 510, expenses: 150 },
    { name: "Fri", sales: 620, purchases: 380, expenses: 90 },
    { name: "Sat", sales: 970, purchases: 620, expenses: 170 },
    { name: "Sun", sales: 760, purchases: 420, expenses: 130 },
  ],
  Weekly: [
    { name: "Week 1", sales: 4200, purchases: 2800, expenses: 650 },
    { name: "Week 2", sales: 5100, purchases: 3300, expenses: 720 },
    { name: "Week 3", sales: 3900, purchases: 2500, expenses: 580 },
    { name: "Week 4", sales: 6200, purchases: 4100, expenses: 900 },
  ],
  Monthly: [
    { name: "Jan", sales: 8400, purchases: 6100, expenses: 1800 },
    { name: "Feb", sales: 7200, purchases: 5400, expenses: 1600 },
    { name: "Mar", sales: 9800, purchases: 7100, expenses: 2200 },
    { name: "Apr", sales: 7600, purchases: 4900, expenses: 1500 },
    { name: "May", sales: 11400, purchases: 8200, expenses: 2400 },
    { name: "Jun", sales: 9300, purchases: 6800, expenses: 1950 },
  ],
  Yearly: [
    { name: "2022", sales: 74000, purchases: 52000, expenses: 16000 },
    { name: "2023", sales: 89000, purchases: 63000, expenses: 19000 },
    { name: "2024", sales: 102000, purchases: 72000, expenses: 23000 },
    { name: "2025", sales: 118000, purchases: 81000, expenses: 26000 },
  ],
};

// Replace these mock functions with fetch/axios calls when the backend is ready.
export async function getDashboardStats(): Promise<DashboardStats> {
  await new Promise((resolve) => setTimeout(resolve, 250));
  return stats;
}

export async function getChartData(period: ReportPeriod): Promise<ChartPoint[]> {
  await new Promise((resolve) => setTimeout(resolve, 180));
  return dataByPeriod[period];
}
