export default function SummaryCards({ summary }) {
  const cards = [
    ["Income", summary?.totalIncome ?? 0],
    ["Expense", summary?.totalExpense ?? 0],
    ["Balance", summary?.balance ?? 0],
    ["Savings", summary?.savings ?? 0],
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(([label, value]) => (
        <div key={label} className="rounded bg-white p-4 shadow">
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-xl font-semibold">${Number(value).toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}
