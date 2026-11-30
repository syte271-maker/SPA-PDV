import axios from "axios";

const baseUrl = "https://sistema-pdv-y60d.onrender.com/purchases"

export const getAllPurchases = async () => await axios.get(baseUrl)

export const getPurchaseById = async (id) => await axios.get(`${baseUrl}/${id}`)

export const createPurchase = async (body) => await axios.post(`${baseUrl}/create`, body)

export const editPurchase = async (id, body) => await axios.patch(`${baseUrl}/update/${id}`, body)

export const cancelPurchase = async (id) => await axios.patch(`${baseUrl}/cancel/${id}`)