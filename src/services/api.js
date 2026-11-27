import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.response.use(
    (response) => response,
    (err) => {
        const message = err.response?.data?.error || err.response?.data?.message || "Erro de conexão com o servidor.";
        return Promise.reject(new Error(message));
    }
);

export default api;