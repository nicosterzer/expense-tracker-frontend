import axiosClient from "./axiosClient";

export const paymentMethodApi = {
  list: () => axiosClient.get("/payment-methods"),
  create: (payload) => axiosClient.post("/payment-methods", payload),
  update: (id, payload) => axiosClient.put(`/payment-methods/${id}`, payload),
  remove: (id) => axiosClient.delete(`/payment-methods/${id}`),
};
