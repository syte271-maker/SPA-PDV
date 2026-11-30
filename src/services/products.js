import axios from "axios"

const baseUrl = "https://sistema-pdv-y60d.onrender.com/products"

export const getAllProducts = async () => await axios.get(`${baseUrl}`)

export const createProduct = async (body) => axios.post(`${baseUrl}/create`, body)