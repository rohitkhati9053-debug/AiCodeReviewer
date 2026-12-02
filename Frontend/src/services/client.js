import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1',
  withCredentials: true,
  timeout: 20000
});

let isRefreshing = false;
let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    try {
      const original = error.config;
<<<<<<< HEAD
      const isAuthEndpoint = original?.url?.includes('/auth/login') || original?.url?.includes('/auth/signup');
=======
      const isAuthEndpoint =
        original?.url?.includes('/auth/login') ||
        original?.url?.includes('/auth/signup') ||
        original?.url?.includes('/auth/refresh');
>>>>>>> secondcommit

      if (error.response?.status === 401 && original && !original._retry && !isAuthEndpoint) {
        original._retry = true;
        if (!isRefreshing) {
          isRefreshing = true;
          refreshPromise = api.post('/auth/refresh').finally(() => {
            isRefreshing = false;
          });
        }
        await refreshPromise;
        return api(original);
      }

      return Promise.reject(error);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export const getErrorMessage = (error) =>
  error?.response?.data?.message || error?.message || 'Something went wrong';

export default api;
