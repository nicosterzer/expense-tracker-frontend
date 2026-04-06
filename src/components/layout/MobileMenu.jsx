import { NavLink } from "react-router-dom";

const links = [
  ["/dashboard", "Dashboard"],
  ["/expenses", "Expenses"],
  ["/incomes", "Incomes"],
  ["/categories", "Categories"],
  ["/budgets", "Budgets"],
];

export default function MobileMenu() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t bg-white md:hidden">
      <div className="grid grid-cols-5">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `p-2 text-center text-xs ${isActive ? "text-slate-900 font-semibold" : "text-slate-500"}`}>
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
