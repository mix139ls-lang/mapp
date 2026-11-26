import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export const api = axios.create({
  baseURL: 'https://api.yourdomain.com/v1', // Замените на ваш реальный URL
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерсептор запросов: автоматическое добавление токена
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await SecureStore.getItemAsync('auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Интерсептор ответов: централизованная обработка ошибок
api.interceptors.response.use(
  (response: AxiosResponse) => response.data, // Возвращаем сразу data
  (error: AxiosError<ApiError>) => {
    const apiError: ApiError = {
      message: error.response?.data?.message ?? error.message ?? 'Ошибка сети',
      status: error.response?.status,
      code: error.response?.data?.code,
    };

    if (apiError.status === 401) {
      console.warn('Unauthorized: Token expired or invalid');
      // Опционально: SecureStore.deleteItemAsync('auth_token');
      // Опционально: навигация на экран логина
    }

    return Promise.reject(apiError);
  }
);

// Утилиты для работы с токеном (если понадобятся в компонентах)
export const tokenStorage = {
  set: (token: string) => SecureStore.setItemAsync('auth_token', token),
  get: () => SecureStore.getItemAsync('auth_token'),
  remove: () => SecureStore.deleteItemAsync('auth_token'),
};