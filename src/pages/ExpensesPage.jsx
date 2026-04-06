import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import MainLayout from "../components/layout/MainLayout";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Modal from "../components/common/Modal";
import Pagination from "../components/common/Pagination";
import Skeleton from "../components/common/Skeleton";
import { expenseApi } from "../api/expenseApi";
import { categoryApi } from "../api/categoryApi";
import { paymentMethodApi } from "../api/paymentMethodApi";
import { useUi } from "../context/UiContext";

const PAGE_SIZE = 8;

export default function ExpensesPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ month: "", year: "", categoryId: "", paymentMethodId: "" });
  const { pushToast } = useUi();

  const createForm = useForm();
  const editForm = useForm();

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.month) params.month = Number(filters.month);
      if (filters.year) params.year = Number(filters.year);
      if (filters.categoryId) params.categoryId = filters.categoryId;
      if (filters.paymentMethodId) params.paymentMethodId = filters.paymentMethodId;

      const [e, c, p] = await Promise.all([expenseApi.list(params), categoryApi.list(), paymentMethodApi.list()]);
      setItems(e.data);
      setCategories(c.data.filter((x) => x.type === 1));
      setMethods(p.data);
    } catch {
      pushToast("Failed to load expenses", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filters.month, filters.year, filters.categoryId, filters.paymentMethodId]);
  useEffect(() => { setPage(1); }, [search, filters.month, filters.year, filters.categoryId, filters.paymentMethodId]);

  const onCreate = async (values) => {
    try {
      const { data } = await expenseApi.create({ ...values, amount: Number(values.amount), paymentMethodId: values.paymentMethodId || null });
      createForm.reset();
      setItems((prev) => [data, ...prev]);
      pushToast("Expense created", "success");
    } catch (error) {
      pushToast(error?.response?.data?.error || "Create failed", "error");
    }
  };

  const startEdit = (item) => {
    setEditingItem(item);
    editForm.reset({ ...item, date: item.date?.slice(0, 10), paymentMethodId: item.paymentMethodId || "" });
  };

  const onUpdate = async (values) => {
    const prevItems = items;
    const optimistic = {
      ...editingItem,
      ...values,
      amount: Number(values.amount),
      paymentMethodId: values.paymentMethodId || null,
    };
    try {
      setItems((prev) => prev.map((x) => (x.id === editingItem.id ? optimistic : x)));
      await expenseApi.update(editingItem.id, { ...values, amount: Number(values.amount), paymentMethodId: values.paymentMethodId || null });
      setEditingItem(null);
      pushToast("Expense updated", "success");
    } catch (error) {
      setItems(prevItems);
      pushToast(error?.response?.data?.error || "Update failed", "error");
    }
  };

  const confirmDelete = async () => {
    const prevItems = items;
    try {
      setItems((prev) => prev.filter((x) => x.id !== pendingDeleteId));
      await expenseApi.remove(pendingDeleteId);
      setPendingDeleteId(null);
      pushToast("Expense removed", "success");
    } catch {
      setItems(prevItems);
      pushToast("Delete failed", "error");
    }
  };

  const filtered = useMemo(() => items.filter((x) => x.description.toLowerCase().includes(search.toLowerCase())), [items, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const categoryOptions = categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>);
  const paymentMethodOptions = methods.map((m) => <option key={m.id} value={m.id}>{m.name}</option>);

  return (
    <MainLayout>
      <ConfirmDialog open={!!pendingDeleteId} title="Delete expense" message="This action cannot be undone." onCancel={() => setPendingDeleteId(null)} onConfirm={confirmDelete} />
      <Modal open={!!editingItem} title="Edit Expense" onClose={() => setEditingItem(null)}>
        <form onSubmit={editForm.handleSubmit(onUpdate)} className="space-y-2">
          <input className="w-full rounded border p-2" placeholder="Description" {...editForm.register("description")} />
          <input className="w-full rounded border p-2" type="number" step="0.01" placeholder="Amount" {...editForm.register("amount")} />
          <input className="w-full rounded border p-2" type="date" {...editForm.register("date")} />
          <select className="w-full rounded border p-2" {...editForm.register("categoryId")}>{categoryOptions}</select>
          <select className="w-full rounded border p-2" {...editForm.register("paymentMethodId")}><option value="">No method</option>{paymentMethodOptions}</select>
          <input className="w-full rounded border p-2" placeholder="Notes" {...editForm.register("notes")} />
          <button className="w-full rounded bg-slate-900 p-2 text-white">Save changes</button>
        </form>
      </Modal>

      <div className="mb-3 grid gap-2 rounded bg-white p-3 shadow dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
        <input className="rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Search description" value={search} onChange={(e) => setSearch(e.target.value)} />
        <input className="rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Month" value={filters.month} onChange={(e) => setFilters((f) => ({ ...f, month: e.target.value }))} />
        <input className="rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Year" value={filters.year} onChange={(e) => setFilters((f) => ({ ...f, year: e.target.value }))} />
        <select className="rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" value={filters.categoryId} onChange={(e) => setFilters((f) => ({ ...f, categoryId: e.target.value }))}><option value="">All categories</option>{categoryOptions}</select>
        <select className="rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" value={filters.paymentMethodId} onChange={(e) => setFilters((f) => ({ ...f, paymentMethodId: e.target.value }))}><option value="">All methods</option>{paymentMethodOptions}</select>
      </div>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <form onSubmit={createForm.handleSubmit(onCreate)} className="space-y-2 rounded bg-white p-4 shadow dark:bg-slate-900">
          <h2 className="font-semibold dark:text-slate-100">New Expense</h2>
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Description" {...createForm.register("description")} />
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" type="number" step="0.01" placeholder="Amount" {...createForm.register("amount")} />
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" type="date" {...createForm.register("date")} />
          <select className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" {...createForm.register("categoryId")}>{categoryOptions}</select>
          <select className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" {...createForm.register("paymentMethodId")}><option value="">No method</option>{paymentMethodOptions}</select>
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Notes" {...createForm.register("notes")} />
          <button className="w-full rounded bg-slate-900 p-2 text-white dark:bg-slate-100 dark:text-slate-900">Create</button>
        </form>

        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
          <h2 className="mb-3 font-semibold dark:text-slate-100">Expenses</h2>
          {loading ? (
            <div className="space-y-2"><Skeleton className="h-8" /><Skeleton className="h-8" /><Skeleton className="h-8" /></div>
          ) : paged.length === 0 ? <EmptyState /> : (
            <>
              <div className="overflow-auto">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-slate-500 dark:text-slate-300"><th>Description</th><th>Amount</th><th>Date</th><th className="text-right">Actions</th></tr></thead>
                  <tbody>
                    {paged.map((x) => (
                      <tr key={x.id} className="border-t dark:border-slate-800">
                        <td className="py-2 dark:text-slate-100">{x.description}</td>
                        <td className="dark:text-slate-100">${Number(x.amount).toFixed(2)}</td>
                        <td className="dark:text-slate-100">{new Date(x.date).toLocaleDateString()}</td>
                        <td className="text-right">
                          <div className="flex justify-end gap-1">
                            <button className="rounded border px-2 py-1 text-xs dark:border-slate-700 dark:text-slate-100" onClick={() => startEdit(x)}>Edit</button>
                            <button className="rounded bg-red-600 px-2 py-1 text-xs text-white" onClick={() => setPendingDeleteId(x.id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
