import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import MainLayout from "../components/layout/MainLayout";
import { budgetApi } from "../api/budgetApi";
import { categoryApi } from "../api/categoryApi";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Modal from "../components/common/Modal";
import Pagination from "../components/common/Pagination";
import Skeleton from "../components/common/Skeleton";
import { useUi } from "../context/UiContext";

const PAGE_SIZE = 8;

export default function BudgetsPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const createForm = useForm();
  const editForm = useForm();
  const { pushToast } = useUi();

  const load = async () => {
    setLoading(true);
    try {
      const [b, c] = await Promise.all([budgetApi.list(), categoryApi.list()]);
      setItems(b.data);
      setCategories(c.data.filter((x) => x.type === 1));
    } catch {
      pushToast("Failed to load budgets", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [search]);

  const onCreate = async (values) => {
    try {
      const { data } = await budgetApi.create({ ...values, month: Number(values.month), year: Number(values.year), limitAmount: Number(values.limitAmount) });
      createForm.reset();
      setItems((prev) => [data, ...prev]);
      pushToast("Budget created", "success");
    } catch (error) {
      pushToast(error?.response?.data?.error || "Create failed", "error");
    }
  };

  const onUpdate = async (values) => {
    const prevItems = items;
    const optimistic = { ...editingItem, ...values, month: Number(values.month), year: Number(values.year), limitAmount: Number(values.limitAmount) };
    try {
      setItems((prev) => prev.map((x) => (x.id === editingItem.id ? optimistic : x)));
      await budgetApi.update(editingItem.id, { ...values, month: Number(values.month), year: Number(values.year), limitAmount: Number(values.limitAmount) });
      setEditingItem(null);
      pushToast("Budget updated", "success");
    } catch (error) {
      setItems(prevItems);
      pushToast(error?.response?.data?.error || "Update failed", "error");
    }
  };

  const onDelete = async () => {
    const prevItems = items;
    try {
      setItems((prev) => prev.filter((x) => x.id !== pendingDeleteId));
      await budgetApi.remove(pendingDeleteId);
      setPendingDeleteId(null);
      pushToast("Budget removed", "success");
    } catch {
      setItems(prevItems);
      pushToast("Delete failed", "error");
    }
  };

  const filtered = useMemo(() => items.filter((x) => `${x.month}/${x.year}`.includes(search) || String(x.limitAmount).includes(search)), [items, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <MainLayout>
      <ConfirmDialog open={!!pendingDeleteId} title="Delete budget" message="This action cannot be undone." onCancel={() => setPendingDeleteId(null)} onConfirm={onDelete} />
      <Modal open={!!editingItem} title="Edit Budget" onClose={() => setEditingItem(null)}>
        <form onSubmit={editForm.handleSubmit(onUpdate)} className="space-y-2">
          <input className="w-full rounded border p-2" type="number" placeholder="Month" {...editForm.register("month")} />
          <input className="w-full rounded border p-2" type="number" placeholder="Year" {...editForm.register("year")} />
          <input className="w-full rounded border p-2" type="number" step="0.01" placeholder="Limit Amount" {...editForm.register("limitAmount")} />
          <select className="w-full rounded border p-2" {...editForm.register("categoryId")}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <button className="w-full rounded bg-slate-900 p-2 text-white">Save changes</button>
        </form>
      </Modal>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <form onSubmit={createForm.handleSubmit(onCreate)} className="space-y-2 rounded bg-white p-4 shadow dark:bg-slate-900">
          <h2 className="font-semibold dark:text-slate-100">New Budget</h2>
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" type="number" placeholder="Month" {...createForm.register("month")} />
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" type="number" placeholder="Year" {...createForm.register("year")} />
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" type="number" step="0.01" placeholder="Limit Amount" {...createForm.register("limitAmount")} />
          <select className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" {...createForm.register("categoryId")}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <button className="w-full rounded bg-slate-900 p-2 text-white dark:bg-slate-100 dark:text-slate-900">Create</button>
        </form>

        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-semibold dark:text-slate-100">Budgets</h2>
            <input className="rounded border p-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <div className="space-y-2"><Skeleton className="h-8" /><Skeleton className="h-8" /><Skeleton className="h-8" /></div>
          ) : paged.length === 0 ? <EmptyState /> : (
            <>
              <ul className="space-y-2">
                {paged.map((x) => (
                  <li key={x.id} className="flex items-center justify-between border-b pb-2 text-sm dark:border-slate-800">
                    <span className="dark:text-slate-100">{x.month}/{x.year} - ${Number(x.limitAmount).toFixed(2)}</span>
                    <div className="flex gap-1">
                      <button className="rounded border px-2 py-1 text-xs dark:border-slate-700 dark:text-slate-100" onClick={() => { setEditingItem(x); editForm.reset(x); }}>Edit</button>
                      <button className="rounded bg-red-600 px-2 py-1 text-xs text-white" onClick={() => setPendingDeleteId(x.id)}>Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
