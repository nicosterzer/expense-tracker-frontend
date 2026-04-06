import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import MainLayout from "../components/layout/MainLayout";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Modal from "../components/common/Modal";
import Pagination from "../components/common/Pagination";
import Skeleton from "../components/common/Skeleton";
import { incomeApi } from "../api/incomeApi";
import { categoryApi } from "../api/categoryApi";
import { useUi } from "../context/UiContext";

const PAGE_SIZE = 8;

export default function IncomesPage() {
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
      const [i, c] = await Promise.all([incomeApi.list(), categoryApi.list()]);
      setItems(i.data);
      setCategories(c.data.filter((x) => x.type === 2));
    } catch {
      pushToast("Failed to load incomes", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [search]);

  const onCreate = async (values) => {
    try {
      const { data } = await incomeApi.create({ ...values, amount: Number(values.amount) });
      createForm.reset();
      setItems((prev) => [data, ...prev]);
      pushToast("Income created", "success");
    } catch {
      pushToast("Create failed", "error");
    }
  };

  const onUpdate = async (values) => {
    const prevItems = items;
    const optimistic = { ...editingItem, ...values, amount: Number(values.amount) };
    try {
      setItems((prev) => prev.map((x) => (x.id === editingItem.id ? optimistic : x)));
      await incomeApi.update(editingItem.id, { ...values, amount: Number(values.amount) });
      setEditingItem(null);
      pushToast("Income updated", "success");
    } catch {
      setItems(prevItems);
      pushToast("Update failed", "error");
    }
  };

  const onDelete = async () => {
    const prevItems = items;
    try {
      setItems((prev) => prev.filter((x) => x.id !== pendingDeleteId));
      await incomeApi.remove(pendingDeleteId);
      setPendingDeleteId(null);
      pushToast("Income removed", "success");
    } catch {
      setItems(prevItems);
      pushToast("Delete failed", "error");
    }
  };

  const filtered = useMemo(() => items.filter((x) => x.description.toLowerCase().includes(search.toLowerCase())), [items, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <MainLayout>
      <ConfirmDialog open={!!pendingDeleteId} title="Delete income" message="This action cannot be undone." onCancel={() => setPendingDeleteId(null)} onConfirm={onDelete} />
      <Modal open={!!editingItem} title="Edit Income" onClose={() => setEditingItem(null)}>
        <form onSubmit={editForm.handleSubmit(onUpdate)} className="space-y-2">
          <input className="w-full rounded border p-2" placeholder="Description" {...editForm.register("description")} />
          <input className="w-full rounded border p-2" type="number" step="0.01" placeholder="Amount" {...editForm.register("amount")} />
          <input className="w-full rounded border p-2" type="date" {...editForm.register("date")} />
          <select className="w-full rounded border p-2" {...editForm.register("categoryId")}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input className="w-full rounded border p-2" placeholder="Notes" {...editForm.register("notes")} />
          <button className="w-full rounded bg-slate-900 p-2 text-white">Save changes</button>
        </form>
      </Modal>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <form onSubmit={createForm.handleSubmit(onCreate)} className="space-y-2 rounded bg-white p-4 shadow dark:bg-slate-900">
          <h2 className="font-semibold dark:text-slate-100">New Income</h2>
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Description" {...createForm.register("description")} />
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" type="number" step="0.01" placeholder="Amount" {...createForm.register("amount")} />
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" type="date" {...createForm.register("date")} />
          <select className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" {...createForm.register("categoryId")}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Notes" {...createForm.register("notes")} />
          <button className="w-full rounded bg-slate-900 p-2 text-white dark:bg-slate-100 dark:text-slate-900">Create</button>
        </form>

        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-semibold dark:text-slate-100">Incomes</h2>
            <input className="rounded border p-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <div className="space-y-2"><Skeleton className="h-8" /><Skeleton className="h-8" /><Skeleton className="h-8" /></div>
          ) : paged.length === 0 ? <EmptyState /> : (
            <>
              <ul className="space-y-2">
                {paged.map((x) => (
                  <li key={x.id} className="flex items-center justify-between border-b pb-2 text-sm dark:border-slate-800">
                    <span className="dark:text-slate-100">{x.description} - ${Number(x.amount).toFixed(2)}</span>
                    <div className="flex gap-1">
                      <button className="rounded border px-2 py-1 text-xs dark:border-slate-700 dark:text-slate-100" onClick={() => { setEditingItem(x); editForm.reset({ ...x, date: x.date?.slice(0, 10) }); }}>Edit</button>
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
