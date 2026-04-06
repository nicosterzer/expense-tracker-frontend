import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import MainLayout from "../components/layout/MainLayout";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";
import Modal from "../components/common/Modal";
import Pagination from "../components/common/Pagination";
import Skeleton from "../components/common/Skeleton";
import { categoryApi } from "../api/categoryApi";
import { useUi } from "../context/UiContext";

const PAGE_SIZE = 8;

export default function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const createForm = useForm({ defaultValues: { type: 1, color: "#334155" } });
  const editForm = useForm();
  const { pushToast } = useUi();

  const load = async () => {
    setLoading(true);
    try {
      setItems((await categoryApi.list()).data);
    } catch {
      pushToast("Failed to load categories", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [search]);

  const onCreate = async (values) => {
    try {
      const { data } = await categoryApi.create({ ...values, type: Number(values.type) });
      createForm.reset({ type: 1, color: "#334155" });
      setItems((prev) => [data, ...prev]);
      pushToast("Category created", "success");
    } catch {
      pushToast("Create failed", "error");
    }
  };

  const onUpdate = async (values) => {
    const prevItems = items;
    const optimistic = { ...editingItem, ...values, type: Number(values.type) };
    try {
      setItems((prev) => prev.map((x) => (x.id === editingItem.id ? optimistic : x)));
      await categoryApi.update(editingItem.id, { ...values, type: Number(values.type) });
      setEditingItem(null);
      pushToast("Category updated", "success");
    } catch {
      setItems(prevItems);
      pushToast("Update failed", "error");
    }
  };

  const onDelete = async () => {
    const prevItems = items;
    try {
      setItems((prev) => prev.filter((x) => x.id !== pendingDeleteId));
      await categoryApi.remove(pendingDeleteId);
      setPendingDeleteId(null);
      pushToast("Category removed", "success");
    } catch {
      setItems(prevItems);
      pushToast("Delete failed", "error");
    }
  };

  const filtered = useMemo(() => items.filter((x) => x.name.toLowerCase().includes(search.toLowerCase())), [items, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <MainLayout>
      <ConfirmDialog open={!!pendingDeleteId} title="Delete category" message="This action cannot be undone." onCancel={() => setPendingDeleteId(null)} onConfirm={onDelete} />
      <Modal open={!!editingItem} title="Edit Category" onClose={() => setEditingItem(null)}>
        <form onSubmit={editForm.handleSubmit(onUpdate)} className="space-y-2">
          <input className="w-full rounded border p-2" placeholder="Name" {...editForm.register("name")} />
          <select className="w-full rounded border p-2" {...editForm.register("type")}><option value={1}>Expense</option><option value={2}>Income</option></select>
          <input className="w-full rounded border p-2" placeholder="Color" {...editForm.register("color")} />
          <input className="w-full rounded border p-2" placeholder="Icon" {...editForm.register("icon")} />
          <button className="w-full rounded bg-slate-900 p-2 text-white">Save changes</button>
        </form>
      </Modal>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <form onSubmit={createForm.handleSubmit(onCreate)} className="space-y-2 rounded bg-white p-4 shadow dark:bg-slate-900">
          <h2 className="font-semibold dark:text-slate-100">New Category</h2>
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Name" {...createForm.register("name")} />
          <select className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" {...createForm.register("type")}><option value={1}>Expense</option><option value={2}>Income</option></select>
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Color" {...createForm.register("color")} />
          <input className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Icon" {...createForm.register("icon")} />
          <button className="w-full rounded bg-slate-900 p-2 text-white dark:bg-slate-100 dark:text-slate-900">Create</button>
        </form>

        <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-semibold dark:text-slate-100">Categories</h2>
            <input className="rounded border p-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <div className="space-y-2"><Skeleton className="h-8" /><Skeleton className="h-8" /><Skeleton className="h-8" /></div>
          ) : paged.length === 0 ? <EmptyState /> : (
            <>
              <ul className="space-y-2 text-sm">
                {paged.map((x) => (
                  <li key={x.id} className="flex items-center justify-between border-b pb-2 dark:border-slate-800">
                    <span className="dark:text-slate-100">{x.name} <span className="text-slate-500">({x.type === 1 ? "Expense" : "Income"})</span></span>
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
