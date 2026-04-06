export default function Drawer({ open, title, onClose, children }) {
  return (
    <div className={`fixed inset-0 z-50 ${open ? "pointer-events-auto" : "pointer-events-none"}`}>
      <div className={`absolute inset-0 bg-black/30 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={onClose} />
      <aside className={`absolute right-0 top-0 h-full w-full max-w-md bg-white p-4 shadow-xl transition-transform dark:bg-slate-900 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold dark:text-slate-100">{title}</h3>
          <button className="rounded border px-2 py-1 text-xs dark:border-slate-700 dark:text-slate-100" onClick={onClose}>Close</button>
        </div>
        {children}
      </aside>
    </div>
  );
}
