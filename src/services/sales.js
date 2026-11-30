import axios from "axios";

const baseUrl = "https://sistema-pdv-y60d.onrender.com/sales"

export const getAllSales = async () => axios.get(`${baseUrl}`);

export const getSaleById = async (id) => await axios.get(`${baseUrl}/${id}`);

export const createSale = async (body) => await axios.post(`${baseUrl}/create`, body);

export const editSale = async (id, body) => await axios.patch(`${baseUrl}/update/${id}`, body)

export const cancelSale = async (id) => await api.patch(`${baseUrl}/cancel/${id}`);