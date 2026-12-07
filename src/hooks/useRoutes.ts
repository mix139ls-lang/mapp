import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiError, AppRoute, PointDetail } from '../data/routes';
import { routesData, toursData } from '../data/routes';
import { api } from './api';

// ==========================================
// 1. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ==========================================

/**
 * Универсальная функция для получения данных из ответа API.
 * Решает проблему, когда ответ приходит как { data: {...} } или сразу как {...}
 */
const unwrapResponse = (response: any) => {
  // Если есть свойство data, берем его. Иначе берем сам объект response
  return response.data !== undefined ? response.data : response;
};

const getLocalRoutes = (): AppRoute[] => {
  return routesData || [];
};

const getLocalTours = (): AppRoute[] => {
  return toursData || [];
};

const mergeSingleItem = (localItem: AppRoute | undefined, serverData: any): AppRoute => {
  if (!serverData || typeof serverData !== 'object') {
    if (!localItem) throw new Error('mergeSingleItem: и local, и server данные отсутствуют');
    return localItem;
  }

  if (!localItem) {
    return serverData as AppRoute;
  }

  const mergedPoints = [...(localItem.points || [])];
  
  if (serverData.points && Array.isArray(serverData.points)) {
    serverData.points.forEach((serverPoint: any, pointIndex: number) => {
      const localPoint = mergedPoints[pointIndex] || {};
      mergedPoints[pointIndex] = {
        ...localPoint,
        ...serverPoint,
        detail: serverPoint.detail || localPoint.detail
      };
    });
  }

  return {
    ...localItem,
    ...serverData,
    points: mergedPoints
  };
};

const mergeArrays = (oldItems: AppRoute[], newServerItems: AppRoute[]): AppRoute[] => {
  if (!Array.isArray(newServerItems)) return oldItems;
  
  const merged = [...oldItems];
  newServerItems.forEach((serverItem) => {
    const index = merged.findIndex(r => r.id === serverItem.id);
    if (index !== -1) {
      const localItem = merged[index];
      const mergedPoints = [...(localItem.points || [])];
      if (serverItem.points) {
        serverItem.points.forEach((serverPoint, pointIndex) => {
          mergedPoints[pointIndex] = { 
            ...(mergedPoints[pointIndex] || {}), 
            ...serverPoint,
            detail: serverPoint.detail || mergedPoints[pointIndex]?.detail 
          };
        });
      }
      merged[index] = { ...localItem, ...serverItem, points: mergedPoints };
    } else {
      merged.push(serverItem);
    }
  });
  return merged;
};

// ==========================================
// 2. ХУКИ СПИСКОВ
// ==========================================

/**
 * Общий хук для списков: сразу отдаёт локальные данные (initialData),
 * асинхронно подтягивает серверные и объединяет их через mergeArrays.
 * Как только серверные данные загрузились — список автоматически перерисуется,
 * потому что setQueryData обновляет тот же queryKey.
 */
const useListWithLocalFirst = (
  kind: 'routes' | 'tours',
  queryKey: string[],
  endpoint: string,
  getLocal: () => AppRoute[],
) => {
  const queryClient = useQueryClient();

  return useQuery<AppRoute[], ApiError>({
    queryKey,
    queryFn: async () => {
      let serverData: AppRoute[];
      try {
        const response = await api.get<AppRoute[]>(endpoint);
        const data = unwrapResponse(response);

        if (!data || !Array.isArray(data)) {
          console.warn(`⚠️ [useList:${kind}] Неверная структура ответа, fallback на локальные.`);
          serverData = getLocal();
        } else {
          serverData = data;
        }
      } catch (error) {
        console.error(`❌ [useList:${kind}] Ошибка сети, fallback на локальные.`, error);
        serverData = getLocal();
      }

      // Мержим локальные данные (уже лежащие в кэше как initialData) с серверными
      // напрямую в кэш — подписанные компоненты перерисуются автоматически.
      queryClient.setQueryData<AppRoute[]>(queryKey, (oldData) =>
        mergeArrays(oldData ?? getLocal(), serverData),
      );

      // Возвращаем результат queryFn таким же смерженным — иначе react-query
      // перезапишет кэш «сырым» ответом сервера после завершения запроса.
      return queryClient.getQueryData<AppRoute[]>(queryKey) ?? serverData;
    },
    initialData: () => getLocal(),
    // Данные всегда считаются устаревшими, чтобы при каждом (в том числе первом)
    // открытии экрана списка запускалась фоновая загрузка серверных данных
    // поверх уже отданных локальных.
    staleTime: 0,
  });
};

export const useRoutes = () =>
  useListWithLocalFirst('routes', ['routes'], '/api2.php?type=route', getLocalRoutes);

export const useTours = () =>
  useListWithLocalFirst('tours', ['tours'], '/api2.php?type=tour', getLocalTours);

// ==========================================
// 3. ХУКИ ОДИНОЧНЫХ ЗАПИСЕЙ (ПО ID)
// ==========================================

export const useRouteById = (id: string | undefined) => {
  return useQuery<AppRoute, ApiError>({
    queryKey: ['routes', id],
    queryFn: async () => {
      if (!id) throw new Error('ID is required');

      const localRoute = getLocalRoutes().find(r => r.id === id);
      
      try {
        const response = await api.get<AppRoute>(`/api2.php?type=route&id=${id}`);
        
        // 🔥 ИСПРАВЛЕНИЕ: корректно извлекаем данные
        const serverData = unwrapResponse(response);
        
        if (!serverData || typeof serverData !== 'object') {
          if (localRoute) return localRoute;
          throw new Error('No data received from server and no local fallback');
        }

        return mergeSingleItem(localRoute, serverData);
      } catch (error) {
        if (localRoute) return localRoute;
        throw error;
      }
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useTourById = (id: string | undefined) => {
  return useQuery<AppRoute, ApiError>({
    queryKey: ['tours', id],
    queryFn: async () => {
      if (!id) throw new Error('ID is required');

      const localTour = getLocalTours().find(r => r.id === id);
      
      try {
        const response = await api.get<AppRoute>(`/api2.php?type=tour&id=${id}`);
        
        // 🔥 ИСПРАВЛЕНИЕ: корректно извлекаем данные
        const serverData = unwrapResponse(response);
        
        if (!serverData || typeof serverData !== 'object') {
          if (localTour) return localTour;
          throw new Error('No data received from server and no local fallback');
        }

        return mergeSingleItem(localTour, serverData);
      } catch (error) {
        if (localTour) return localTour;
        throw error;
      }
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

// ==========================================
// 4. УДОБНЫЕ ХУКИ ДЛЯ ТОЧЕК
// ==========================================

export const useRoutePoints = (id: string | undefined) => {
  const { data: route, ...rest } = useRouteById(id);
  return { points: route?.points ?? [], ...rest };
};

export const useTourPoints = (id: string | undefined) => {
  const { data: route, ...rest } = useTourById(id);
  return { points: route?.points ?? [], ...rest };
};

// ==========================================
// 5. ХУКИ ДЕТАЛЕЙ ТОЧКИ
// ==========================================

export const usePointDetail = (routeId: string | undefined, pointIndex: number | undefined) => {
  return useQuery<PointDetail, ApiError>({
    queryKey: ['pointDetail', routeId, pointIndex],
    queryFn: async () => {
      if (!routeId || pointIndex === undefined) throw new Error('Параметры обязательны');
      
      const route = getLocalRoutes().find(r => r.id === routeId);
      if (route?.points?.[pointIndex]?.detail) {
        return route.points[pointIndex].detail;
      }
      
      const response = await api.get<PointDetail>(`/api2.php?type=route&routeId=${routeId}&pointIndex=${pointIndex}`);
      const data = unwrapResponse(response);
      
      if (!data) throw new Error('No detail data from server');
      return data;
    },
    enabled: !!routeId && pointIndex !== undefined,
  });
};

export const useTourPointDetail = (routeId: string | undefined, pointIndex: number | undefined) => {
  return useQuery<PointDetail, ApiError>({
    queryKey: ['tourPointDetail', routeId, pointIndex],
    queryFn: async () => {
      if (!routeId || pointIndex === undefined) throw new Error('Параметры обязательны');
      
      const tour = getLocalTours().find(r => r.id === routeId);
      if (tour?.points?.[pointIndex]?.detail) {
        return tour.points[pointIndex].detail;
      }
      
      const response = await api.get<PointDetail>(`/api2.php?type=tour&routeId=${routeId}&pointIndex=${pointIndex}`);
      const data = unwrapResponse(response);
      
      if (!data) throw new Error('No detail data from server');
      return data;
    },
    enabled: !!routeId && pointIndex !== undefined,
  });
};


export interface BookingData {
  tourId: string;
  fullName: string;
  phone: string;
  date: string;    // YYYY-MM-DD
  time: string;    // HH:MM
}

export interface BookingResponse {
  success: boolean;
  message?: string;
  bookingId?: string;
}

export const useBookTour = () => {
  return useMutation<BookingResponse, Error, BookingData>({
    mutationFn: async (data: BookingData) => {
      try {
        // Отправляем POST-запрос
        const response = await api.post('/api2.php?type=booking', data);
        const result = unwrapResponse(response);
        
        if (!result || !result.success) {
          throw new Error(result?.message || 'Ошибка бронирования');
        }
        
        return result;
      } catch (error: any) {
        throw new Error(error?.message || 'Не удалось отправить заявку');
      }
    },
  });
};