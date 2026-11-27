import axios from "axios";

const baseUrl = "https://sistema-pdv-y60d.onrender.com"

export const getAllSales = async () => axios.get(`${baseUrl}/sales`)

export const getAllProducts = async () => axios.get(`${baseUrl}/products`)
