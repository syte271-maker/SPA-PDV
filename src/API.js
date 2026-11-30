import axios from "axios";

const baseUrl = "https://sistema-pdv-y60d.onrender.com"

export const getAllSales = async () => await axios.get(`${baseUrl}/sales`)

export const createSale = async (body) => await axios.post(`${baseUrl}/sales/create`, body)

export const getAllProducts = async () => await axios.get(`${baseUrl}/products`)

export const getAllPurchases = async () => await api.get(`${baseUrl}/purchases`);

export const createPurchase = async (body) => await api.post(`${baseUrl}/purchases/create`, body);

export const cancelPurchase = async (id) => await api.patch(`${baseUrl}/purchases/cancel/${id}`);
