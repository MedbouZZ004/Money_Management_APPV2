import { useEffect, useState } from "react";
import api from "../services/api";
import type { CategoryDTO } from "../types";
import { Plus, Pencil, X } from "lucide-react";

export default function Categories() {
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<CategoryDTO | null>(null);
  const [form, setForm] = useState({ name: "", icon: "", type: "EXPENSE" as "INCOME" | "EXPENSE" });

  const fetchData = async () => {
    try {
      const res = await api.get<CategoryDTO[]>("/categories");
      setCategories(res.data);
    } catch {
      setError("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (editing?.category_id) {
        await api.put(`/categories/${editing.category_id}`, form);
      } else {
        await api.post("/categories", form);
      }
      setShowForm(false);
      setEditing(null);
      setForm({ name: "", icon: "", type: "EXPENSE" });
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save category.");
    }
  };

  const startEdit = (cat: CategoryDTO) => {
    setEditing(cat);
    setForm({ name: cat.name, icon: cat.icon || "", type: cat.type });
    setShowForm(true);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", icon: "", type: "EXPENSE" });
    setShowForm(true);
  };

  if (loading)
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Categories</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
        >
          <Plus size={16} />
          Add Category
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
          <button className="float-right" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Category name"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              placeholder="Icon (emoji)"
              value={form.icon}
              onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))}
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm"
            />
            <select
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as "INCOME" | "EXPENSE" }))}
              className="px-4 py-2.5 border border-slate-300 rounded-lg text-sm"
            >
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
            >
              {editing ? "Update" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
              }}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.category_id}
            className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{cat.icon || "📁"}</span>
              <div>
                <p className="font-medium text-slate-700">{cat.name}</p>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    cat.type === "INCOME"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {cat.type}
                </span>
              </div>
            </div>
            <button
              onClick={() => startEdit(cat)}
              className="text-slate-400 hover:text-indigo-600"
            >
              <Pencil size={16} />
            </button>
          </div>
        ))}
        {categories.length === 0 && (
          <div className="col-span-full text-center py-12 text-sm text-slate-400">
            No categories yet. Create one!
          </div>
        )}
      </div>
    </div>
  );
}
