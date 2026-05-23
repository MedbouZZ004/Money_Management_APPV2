import { useEffect, useState } from "react";
import api from "../services/api";
import type { IncomeDTO, CategoryDTO } from "../types";
import { Plus, Trash2, Filter, X } from "lucide-react";

export default function Incomes() {
  const [incomes, setIncomes] = useState<IncomeDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    keyword: "",
    sortBy: "date",
    direction: "DESC",
  });
  const [showFilter, setShowFilter] = useState(false);

  const [form, setForm] = useState({
    name: "",
    amount: "",
    categoryId: "",
    date: new Date().toISOString().split("T")[0],
    icon: "",
  });

  const fetchData = async () => {
    try {
      const [incRes, catRes] = await Promise.all([
        api.get<IncomeDTO[]>("/incomes"),
        api.get<CategoryDTO[]>("/categories", { params: { type: "INCOME" } }),
      ]);
      setIncomes(incRes.data);
      setCategories(catRes.data);
    } catch {
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/incomes", {
        name: form.name,
        amount: parseFloat(form.amount),
        categoryId: parseInt(form.categoryId),
        date: form.date,
        icon: form.icon || undefined,
      });
      setShowForm(false);
      setForm({
        name: "",
        amount: "",
        categoryId: "",
        date: new Date().toISOString().split("T")[0],
        icon: "",
      });
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add income.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/incomes/${id}`);
      fetchData();
    } catch {
      setError("Failed to delete income.");
    }
  };

  const handleFilter = async () => {
    try {
      const params: Record<string, string> = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.keyword) params.keyword = filters.keyword;
      params.sortBy = filters.sortBy;
      params.direction = filters.direction;
      const res = await api.get<IncomeDTO[]>("/incomes/filter", { params });
      setIncomes(res.data);
    } catch {
      setError("Filter failed.");
    }
  };

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  if (loading)
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Incomes</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilter(!showFilter)}
            className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <Filter size={16} />
            Filter
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
          >
            <Plus size={16} />
            Add Income
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
          <button className="float-right" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {showFilter && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value }))}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((p) => ({ ...p, endDate: e.target.value }))}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Search keyword..."
              value={filters.keyword}
              onChange={(e) => setFilters((p) => ({ ...p, keyword: e.target.value }))}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters((p) => ({ ...p, sortBy: e.target.value }))}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="name">Name</option>
            </select>
            <select
              value={filters.direction}
              onChange={(e) => setFilters((p) => ({ ...p, direction: e.target.value }))}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="DESC">Descending</option>
              <option value="ASC">Ascending</option>
            </select>
          </div>
          <button
            onClick={handleFilter}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
          >
            Apply Filters
          </button>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Income name"
              required
              value={form.name}
              onChange={update("name")}
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Amount"
              required
              value={form.amount}
              onChange={update("amount")}
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            <select
              required
              value={form.categoryId}
              onChange={update("categoryId")}
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={form.date}
              onChange={update("date")}
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Icon emoji (optional)"
              value={form.icon}
              onChange={update("icon")}
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                Name
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                Category
              </th>
              <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                Date
              </th>
              <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                Amount
              </th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {incomes.map((inc) => (
              <tr key={inc.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-sm font-medium text-slate-700">
                  {inc.icon} {inc.name}
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">
                  {inc.categoryName}
                </td>
                <td className="px-6 py-4 text-sm text-slate-500">{inc.date}</td>
                <td className="px-6 py-4 text-sm font-semibold text-emerald-600 text-right">
                  +$ {inc.amount?.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => inc.id && handleDelete(inc.id)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {incomes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-400">
                  No incomes this month.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
