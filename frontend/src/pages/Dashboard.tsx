import { useEffect, useState } from "react";
import api from "../services/api";
import type { DashboardData } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { TrendingUp, TrendingDown, Wallet, ArrowRight } from "lucide-react";

const COLORS = ["#10b981", "#ef4444", "#f59e0b", "#6366f1", "#ec4899"];

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<DashboardData>("/dashboard").then((res) => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        Loading...
      </div>
    );
  }

  const pieData = [
    { name: "Income", value: data?.totalIncome ?? 0 },
    { name: "Expense", value: data?.totalExpense ?? 0 },
  ];

  const latestTransactions = data?.recentTransactions?.slice(0, 5) ?? [];

  const chartData = latestTransactions.map((t) => ({
    name: t.name.length > 10 ? t.name.slice(0, 10) + "..." : t.name,
    amount: t.amount,
    type: t.type,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Income</p>
              <p className="text-2xl font-bold text-emerald-600">
                ${data?.totalIncome?.toFixed(2) ?? "0.00"}
              </p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <TrendingUp className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Expense</p>
              <p className="text-2xl font-bold text-red-500">
                ${data?.totalExpense?.toFixed(2) ?? "0.00"}
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <TrendingDown className="text-red-500" size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Balance</p>
              <p
                className={`text-2xl font-bold ${
                  (data?.balance ?? 0) >= 0 ? "text-indigo-600" : "text-red-500"
                }`}
              >
                ${data?.balance?.toFixed(2) ?? "0.00"}
              </p>
            </div>
            <div className="p-3 bg-indigo-50 rounded-lg">
              <Wallet className="text-indigo-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-700 mb-4">
            Income vs Expense
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-700 mb-4">
            Income / Expense Split
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {pieData.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-700">
            Recent Transactions
          </h2>
          <ArrowRight size={18} className="text-slate-400" />
        </div>
        <div className="divide-y divide-slate-100">
          {latestTransactions.map((t, i) => (
            <div key={i} className="flex items-center justify-between px-6 py-3">
              <div className="flex items-center gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    t.type === "INCOME" ? "bg-emerald-50" : "bg-red-50"
                  }`}
                >
                  {t.type === "INCOME" ? (
                    <TrendingUp
                      size={16}
                      className="text-emerald-600"
                    />
                  ) : (
                    <TrendingDown size={16} className="text-red-500" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-400">{t.date}</p>
                </div>
              </div>
              <span
                className={`text-sm font-semibold ${
                  t.type === "INCOME" ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {t.type === "INCOME" ? "+" : "-"}$ {t.amount.toFixed(2)}
              </span>
            </div>
          ))}
          {latestTransactions.length === 0 && (
            <p className="px-6 py-4 text-sm text-slate-400">
              No recent transactions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
