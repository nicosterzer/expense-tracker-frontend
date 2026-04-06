import { useAuth } from "../../context/AuthContext";
import { useUi } from "../../context/UiContext";

export default function Navbar({ title }) {
  const { logout } = useAuth();
  const { theme, toggleTheme } = useUi();

  return (
    <header className="flex items-center justify-between border-b bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-lg font-semibold dark:text-slate-100">{title}</h1>
      <div className="flex items-center gap-2">
        <button className="rounded border px-3 py-1 text-sm dark:border-slate-700 dark:text-slate-100" onClick={toggleTheme}>
          {theme === "dark" ? "Light" : "Dark"}
        </button>
        <button className="rounded bg-slate-900 px-3 py-1 text-sm text-white dark:bg-slate-100 dark:text-slate-900" onClick={logout}>Logout</button>
      </div>
    </header>
  );
}
