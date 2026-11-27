const baseUrl = import.meta.env.BASE_URL

export const getAllProducts = async () => await axios.get(`${baseUrl}/products`)