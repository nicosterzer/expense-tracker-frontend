export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-3 flex items-center justify-end gap-2 text-sm">
      <button disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="rounded border px-2 py-1 disabled:opacity-50 dark:border-slate-700 dark:text-slate-100">Prev</button>
      <span className="dark:text-slate-100">Page {page} / {totalPages}</span>
      <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="rounded border px-2 py-1 disabled:opacity-50 dark:border-slate-700 dark:text-slate-100">Next</button>
    </div>
  );
}
