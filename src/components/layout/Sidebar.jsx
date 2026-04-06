import { NavLink } from "react-router-dom";

const links = [
  ["/dashboard", "Dashboard"],
  ["/expenses", "Expenses"],
  ["/incomes", "Incomes"],
  ["/categories", "Categories"],
  ["/budgets", "Budgets"],
  ["/settings", "Settings"],
];

export default function Sidebar() {
  return (
    <aside className="hidden w-56 border-r bg-white md:block">
      <div className="p-4 text-xl font-bold">ExpenseTracker</div>
      <nav className="space-y-1 px-2">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `block rounded px-3 py-2 text-sm ${isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"}`}>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
