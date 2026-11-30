import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiError, AppRoute, PointDetail } from '../data/routes';
import { routesData } from '../data/routes';
import { api } from './api';

// Функция для получения локальных данных
const getLocalRoutes = (): AppRoute[] => {
  return routesData || [];
};

/**
 * Вспомогательная функция для глубокого слияния маршрутов
 */
const mergeRoutes = (oldRoutes: AppRoute[], newServerRoutes: AppRoute[]): AppRoute[] => {
  const merged = [...oldRoutes]; // Копируем старые данные

  newServerRoutes.forEach((serverRoute) => {
    const index = merged.findIndex(r => r.id === serverRoute.id);
    
    if (index !== -1) {
      // Маршрут существует: выполняем глубокое слияние точек
      const localRoute = merged[index];
      const mergedPoints = [...localRoute.points];
      
      if (serverRoute.points) {
        serverRoute.points.forEach((serverPoint, pointIndex) => {
          if (mergedPoints[pointIndex]) {
            // Точка существует: сливаем свойства
            mergedPoints[pointIndex] = { 
              ...mergedPoints[pointIndex], 
              ...serverPoint,
              // Если у сервера нет detail, оставляем локальный/старый
              detail: serverPoint.detail || mergedPoints[pointIndex].detail 
            };
          } else {
            // Новая точка с сервера
            mergedPoints.push(serverPoint);
          }
        });
      }
      
      // Обновляем маршрут в общем списке
      merged[index] = { 
        ...localRoute, 
        ...serverRoute, 
        points: mergedPoints 
      };
    } else {
      // Нового маршрута нет в старых данных, добавляем
      merged.push(serverRoute);
    }
  });
  
  return merged;
};

export const useRoutes = () => {
  const queryClient = useQueryClient();

  return useQuery<AppRoute[], ApiError>({
    queryKey: ['routes'],
    queryFn: async () => {
      console.log('🌐 [useRoutes] Начинаем запрос к /api2.php...');
      try {
        const response = await api.get<AppRoute[]>('/api2.php');
        console.log('📥 [useRoutes] Полный ответ сервера:', response);
        console.log('📦 [useRoutes] response.data:', response.data);

        // 🔥 ЗАЩИТА №1: Если сервер вернул что-то странное или пустое
        if (!response.data) {
          console.warn('⚠️ [useRoutes] Сервер вернул undefined в data. Используем локальные данные.');
          return getLocalRoutes(); 
        }

        // 🔥 ЗАЩИТА №2: Убедимся, что это массив
        if (!Array.isArray(response.data)) {
          console.warn('⚠️ [useRoutes] Сервер вернул не массив. Используем локальные данные.');
          return getLocalRoutes();
        }

        return response.data;
      } catch (error) {
        console.error('❌ [useRoutes] Ошибка сети или сервера:', error);
        // Если запрос упал, React Query сам обработает это как ошибку (isError = true),
        // но мы можем явно вернуть локальные данные как fallback, чтобы приложение не ломалось
        return getLocalRoutes(); 
      }
    },
    
    // 🔥 ЗАЩИТА №3: Гарантируем, что initialData — это массив
    initialData: () => {
      const local = getLocalRoutes();
      console.log('📂 [useRoutes] initialData (локальные данные):', local);
      return local;
    },
    
    onSuccess: (newServerData) => {
      console.log('✅ [useRoutes] onSuccess, обновляем кэш. Новые данные:', newServerData);
      queryClient.setQueryData(['routes'], (oldData: AppRoute[] | undefined) => {
        if (!oldData) return newServerData;
        return mergeRoutes(oldData, newServerData);
      });
    },

    staleTime: 1000 * 60 * 10,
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
      const localRoute = getLocalRoutes().find(r => r.id === id);
      if (localRoute) {
        return localRoute;
      }
      
      const serverRoute = await api.get<AppRoute>(`/api2.php?id=${id}`);
      
      // 3. Обновляем локальные данные (без кэширования)
      // В реальном приложении здесь может быть логика обновления состояния
      // Но для простоты мы просто возвращаем серверные данные
      
      return serverRoute;
      
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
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
