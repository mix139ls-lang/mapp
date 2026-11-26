import { useQuery } from '@tanstack/react-query';
import type { ApiError, AppRoute } from '../data/routes';
import { api } from './api';

/**
 * Получение списка всех маршрутов
 */
export const useRoutes = () => {
  return useQuery<AppRoute[], ApiError>({
    queryKey: ['routes'],
    queryFn: () => api.get<AppRoute[]>('/routes'),
    staleTime: 1000 * 60 * 10, // Кеш актуален 10 минут
  });
};

/**
 * Получение конкретного маршрута по ID
 * @param id - ID маршрута (например, '1' или '2')
 */
export const useRouteById = (id: string | undefined) => {
  return useQuery<AppRoute, ApiError>({
    queryKey: ['routes', id],
    queryFn: () => api.get<AppRoute>(`/routes/${id}`),
    enabled: !!id, // Запрос не выполнится, пока id не будет передан
    staleTime: 1000 * 60 * 5, // Кеш актуален 5 минут
  });
};

/**
 * Удобный хук, если компоненту нужны только точки маршрута
 */
export const useRoutePoints = (id: string | undefined) => {
  const { data: route, ...rest } = useRouteById(id);
  
  return {
    points: route?.points ?? [],
    ...rest,
  };
};