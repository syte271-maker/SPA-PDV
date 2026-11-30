import axios from "axios";

const baseUrl = "https://sistema-pdv-y60d.onrender.com/stock"

export const getAllStockMovements = async () => await axios.get(baseUrl)

export const createLossMovement = async (body) => await axios.post(`${baseUrl}/loss`, body)

export const createAdjustmentMovement = async (body) => await axios.post(`${baseUrl}/adjustment`, body)
