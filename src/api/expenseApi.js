import axiosClient from "./axiosClient";

export const expenseApi = {
  list: (params) => axiosClient.get("/expenses", { params }),
  create: (payload) => axiosClient.post("/expenses", payload),
  update: (id, payload) => axiosClient.put(`/expenses/${id}`, payload),
  remove: (id) => axiosClient.delete(`/expenses/${id}`),
};
