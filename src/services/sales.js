import axios from "axios";

const baseUrl = "https://sistema-pdv-y60d.onrender.com"

export const getAllSales = async () => axios.get(`${baseUrl}/sales`);

export const createSale = async (body) => (await api.post("/sales", body)).data;

export const cancelSale = async (id) => (await api.patch(`/sales/${id}/cancel`)).data;