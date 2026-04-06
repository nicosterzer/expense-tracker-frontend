import axiosClient from "./axiosClient";

export const incomeApi = {
  list: () => axiosClient.get("/incomes"),
  create: (payload) => axiosClient.post("/incomes", payload),
  update: (id, payload) => axiosClient.put(`/incomes/${id}`, payload),
  remove: (id) => axiosClient.delete(`/incomes/${id}`),
};
