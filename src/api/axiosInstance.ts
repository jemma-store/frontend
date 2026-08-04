import axios, {
  InternalAxiosRequestConfig,
  AxiosError,
} from 'axios';

import { ContentType } from '@/enums';
import { refreshAccessToken } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';
import { getCsrfHeader, isMutatingMethod } from '@/utils/csrf';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    Accept: ContentType.JSON,
    'ngrok-skip-browser-warning': 'true',
  },
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    if (isMutatingMethod(config.method) && config.headers) {
      const csrfHeader = getCsrfHeader();
      Object.entries(csrfHeader).forEach(([key, value]) => {
        config.headers.set(key, value);
      });
    }

    return config;
  },
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;
      try {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          return axiosInstance(originalRequest);
        }
      } catch (err) {
        console.error('Помилка автоматичного оновлення сесії', err);
      }
      useAuthStore.getState().clearSession();
    }
    return Promise.reject(error);
  }
);
export default axiosInstance;
