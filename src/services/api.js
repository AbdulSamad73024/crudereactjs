import axios from "axios";

const api = axios.create({
baseURL:import.meta.env.VITE_API_BASE_URL,
headers:{"Content-Type":"application/json"},
});

// global response error handler
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("API Error:", err.response?.data || err.message);
    return Promise.reject(err);
  }
);

export const EmployeeApi = {
  getAll: async () => (await api.get("/employee")).data,
  create: async (data) => (await api.post("/employee", data)).data,
};