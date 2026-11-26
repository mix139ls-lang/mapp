import { useQuery } from '@tanstack/react-query';
import type { ApiError, AppRoute, PointDetail } from '../data/routes';
import { routesData } from '../data/routes';
import { api } from './api';

// Функция для получения локальных данных
const getLocalRoutes = (): AppRoute[] => {
  return routesData || [];
};

/**
 * Получение списка всех маршрутов
 * Сначала отдает статичные данные, затем (опционально) обновляет с сервера
 */
export const useRoutes = () => {
  return useQuery<AppRoute[], ApiError>({
    queryKey: ['routes'],
        queryFn: async () => {
      try {
        // Пытаемся получить свежие данные с сервера
        const serverRoutes = await api.get<AppRoute[]>('/api2.php');
        
        // Сливаем серверные данные с локальными
        const newMerged = [...getLocalRoutes()];
        
        serverRoutes.forEach((serverRoute) => {
          const index = newMerged.findIndex(r => r.id === serverRoute.id);
          
          if (index !== -1) {
            // Маршрут существует: выполняем глубокое слияние точек
            const localRoute = newMerged[index];
            const mergedPoints = [...localRoute.points];
            
            if (serverRoute.points) {
              serverRoute.points.forEach((serverPoint, pointIndex) => {
                if (mergedPoints[pointIndex]) {
                  // Точка существует: сливаем свойства, сохраняя локальные детали
                  mergedPoints[pointIndex] = { 
                    ...mergedPoints[pointIndex], 
                    ...serverPoint,
                    // Если у сервера нет detail, оставляем локальный
                    detail: serverPoint.detail || mergedPoints[pointIndex].detail 
                  };
                } else {
                  // Новая точка с сервера
                  mergedPoints.push(serverPoint);
                }
              });
            }
            
            // Обновляем маршрут в общем списке
            newMerged[index] = { 
              ...localRoute, 
              ...serverRoute, 
              points: mergedPoints 
            };
          } else {
            // Нового маршрута нет локально, просто добавляем
            newMerged.push(serverRoute);
          }
        });
        
        // Удаляем обновление глобальной переменной
        return newMerged;
      } catch (error) {
        // Если сервер недоступен, возвращаем локальные данные
        console.warn('Сервер недоступен, используются локальные данные');
        return getLocalRoutes();
      }
    },

    // Инициализируем начальные данные сразу из локального хранилища
    initialData: getLocalRoutes(),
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
    queryFn: async () => {
      // 1. Проверяем локальное хранилище (статичные данные)
      const localRoute = getLocalRoutes().find(r => r.id === id);
      if (localRoute) {
        return localRoute;
      }
      
      // 2. Если данных нет локально, делаем запрос к серверу
      const serverRoute = await api.get<AppRoute>(`/api2.php?id=${id}`);
      
      // 3. Обновляем локальные данные (без кэширования)
      // В реальном приложении здесь может быть логика обновления состояния
      // Но для простоты мы просто возвращаем серверные данные
      
      return serverRoute;
    },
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

/**
 * Получение детальных данных точки маршрута
 * Сначала проверяет локальный кэш, затем делает запрос
 */
export const usePointDetail = (routeId: string | undefined, pointIndex: number | undefined) => {
  return useQuery<PointDetail, ApiError>({
    queryKey: ['pointDetail', routeId, pointIndex],
    queryFn: async () => {
      if (!routeId || pointIndex === undefined) {
        throw new Error('Параметры routeId и pointIndex обязательны');
      }
      
      // 1. Ищем маршрут в локальном хранилище
      const route = getLocalRoutes().find(r => r.id === routeId);
      if (route && route.points[pointIndex]?.detail) {
        return route.points[pointIndex].detail;
      }
      
      // 2. Если данных нет локально, делаем запрос к серверу
      const detailData = await api.get<PointDetail>(`/api2.php?routeId=${routeId}&pointIndex=${pointIndex}`);
      
      // 3. Сохраняем полученные данные в локальный кэш (в структуру маршрута)
      if (route) {
        if (!route.points[pointIndex]) {
          route.points[pointIndex] = {} as any; // Инициализируем, если точки не было
        }
        route.points[pointIndex].detail = detailData;
      }
      
      return detailData;
    },
    enabled: !!routeId && pointIndex !== undefined,
  });
};
