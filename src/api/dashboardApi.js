import axiosClient from "./axiosClient";

export const dashboardApi = {
  summary: (month, year) => axiosClient.get("/dashboard/summary", { params: { month, year } }),
  expensesByCategory: (month, year) => axiosClient.get("/dashboard/expenses-by-category", { params: { month, year } }),
  incomesVsExpenses: (year) => axiosClient.get("/dashboard/incomes-vs-expenses", { params: { year } }),
  recentTransactions: () => axiosClient.get("/dashboard/recent-transactions"),
  budgetProgress: (month, year) => axiosClient.get("/dashboard/budget-progress", { params: { month, year } }),
};
