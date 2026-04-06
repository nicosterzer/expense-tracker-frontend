import { useUi } from "../../context/UiContext";

export default function ToastContainer() {
  const { toasts, removeToast } = useUi();

  return (
    <div className="fixed right-3 top-3 z-50 space-y-2">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          className={`block min-w-56 rounded px-4 py-2 text-left text-sm text-white shadow ${
            toast.type === "error" ? "bg-red-600" : toast.type === "success" ? "bg-emerald-600" : "bg-slate-800"
          }`}
        >
          {toast.message}
        </button>
      ))}
    </div>
  );
}
