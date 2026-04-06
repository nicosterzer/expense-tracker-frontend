import { useEffect, useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import MainLayout from "../components/layout/MainLayout";
import SummaryCards from "../components/dashboard/SummaryCards";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import Drawer from "../components/common/Drawer";
import { dashboardApi } from "../api/dashboardApi";

const colors = ["#334155", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

export default function DashboardPage() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [byCategory, setByCategory] = useState([]);
  const [ivs, setIvs] = useState([]);
  const [recent, setRecent] = useState([]);
  const [budgetProgress, setBudgetProgress] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [s, c, y, r, b] = await Promise.all([
          dashboardApi.summary(month, year),
          dashboardApi.expensesByCategory(month, year),
          dashboardApi.incomesVsExpenses(year),
          dashboardApi.recentTransactions(),
          dashboardApi.budgetProgress(month, year),
        ]);
        setSummary(s.data);
        setByCategory(c.data);
        setIvs(y.data);
        setRecent(r.data);
        setBudgetProgress(b.data);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [month, year]);

  const selectedDetails = useMemo(() => selectedTransaction, [selectedTransaction]);

  return (
    <MainLayout>
      <Drawer open={!!selectedTransaction} title="Transaction Details" onClose={() => setSelectedTransaction(null)}>
        {selectedDetails && (
          <div className="space-y-2 text-sm dark:text-slate-100">
            <p><span className="font-semibold">Description:</span> {selectedDetails.description}</p>
            <p><span className="font-semibold">Amount:</span> ${Number(selectedDetails.amount).toFixed(2)}</p>
            <p><span className="font-semibold">Type:</span> {selectedDetails.type}</p>
            <p><span className="font-semibold">Date:</span> {new Date(selectedDetails.date).toLocaleString()}</p>
            <p className="text-xs text-slate-500">Transaction id: {selectedDetails.id}</p>
          </div>
        )}
      </Drawer>

      <div className="mb-4 flex flex-wrap gap-2">
        <select className="rounded border p-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={month} onChange={(e) => setMonth(Number(e.target.value))}>{Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{m}</option>)}</select>
        <input className="rounded border p-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
      </div>
      {loading ? <Loader /> : (
        <div className="space-y-4">
          <SummaryCards summary={summary} />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
              <h3 className="mb-3 font-semibold dark:text-slate-100">Expenses by Category</h3>
              {byCategory.length === 0 ? <EmptyState title="No categorized expenses" message="Try selecting another month or add expense records." /> : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={byCategory} dataKey="totalAmount" nameKey="categoryName" cx="50%" cy="50%" outerRadius={80} label>
                        {byCategory.map((_, idx) => <Cell key={idx} fill={colors[idx % colors.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
              <h3 className="mb-3 font-semibold dark:text-slate-100">Incomes vs Expenses</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ivs}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="income" fill="#22c55e" />
                    <Bar dataKey="expense" fill="#ef4444" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
              <h3 className="mb-3 font-semibold dark:text-slate-100">Recent Transactions</h3>
              {recent.length === 0 ? <EmptyState title="No recent transactions" message="Once you add incomes or expenses, they will appear here." /> : (
                <ul className="space-y-2 text-sm">
                  {recent.map((item) => (
                    <li key={item.id} className="flex cursor-pointer justify-between border-b pb-2 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800" onClick={() => setSelectedTransaction(item)}>
                      <div>
                        <p className="font-medium dark:text-slate-100">{item.description}</p>
                        <p className="text-slate-500">{item.type} - {new Date(item.date).toLocaleDateString()}</p>
                      </div>
                      <p className="dark:text-slate-100">${Number(item.amount).toFixed(2)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded bg-white p-4 shadow dark:bg-slate-900">
              <h3 className="mb-3 font-semibold dark:text-slate-100">Budget Progress</h3>
              {budgetProgress.length === 0 ? <EmptyState title="No budgets configured" message="Create monthly budgets to track category spending." /> : (
                <div className="space-y-3">
                  {budgetProgress.map((item) => (
                    <div key={item.budgetId}>
                      <div className="mb-1 flex justify-between text-sm dark:text-slate-100"><span>{item.categoryName}</span><span>{item.progressPercentage}%</span></div>
                      <div className="h-2 rounded bg-slate-200 dark:bg-slate-800"><div className="h-2 rounded bg-slate-800 dark:bg-slate-300" style={{ width: `${Math.min(item.progressPercentage, 100)}%` }} /></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
