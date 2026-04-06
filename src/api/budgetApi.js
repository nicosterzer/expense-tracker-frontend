import axiosClient from "./axiosClient";

export const budgetApi = {
  list: () => axiosClient.get("/budgets"),
  create: (payload) => axiosClient.post("/budgets", payload),
  update: (id, payload) => axiosClient.put(`/budgets/${id}`, payload),
  remove: (id) => axiosClient.delete(`/budgets/${id}`),
};
