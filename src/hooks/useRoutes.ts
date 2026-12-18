import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
// 🔥 НОВОЕ: добавлен тип AppRoutePoint и pointsData в импорт
import type { ApiError, AppRoute, AppRouteUnit, PointDetail } from '../data/routes';
import { routesData, toursData, unitsData } from '../data/routes';
import { api } from './api';

// ==========================================
// 1. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ==========================================

const unwrapResponse = (response: any) => {
  return response.data !== undefined ? response.data : response;
};

const getLocalRoutes = (): AppRoute[] => routesData || [];
const getLocalTours = (): AppRoute[] => toursData || [];
// 🔥 НОВОЕ: получение локальных точек (с защитой, если pointsData вдруг не экспортирован)
const getLocalPoints = (): AppRouteUnit[] => (unitsData as AppRouteUnit[]) || [];

const mergeSingleItem = (localItem: AppRoute | undefined, serverData: any): AppRoute => {
  if (!serverData || typeof serverData !== 'object') {
    if (!localItem) throw new Error('mergeSingleItem: и local, и server данные отсутствуют');
    return localItem;
  }
  if (!localItem) return serverData as AppRoute;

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
  return { ...localItem, ...serverData, points: mergedPoints };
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

// 🔥 НОВОЕ: функция слияния именно для массива точек (они проще, чем AppRoute)
const mergePointsArrays = (oldItems: AppRouteUnit[], newServerItems: AppRouteUnit[]): AppRouteUnit[] => {
  if (!Array.isArray(newServerItems)) return oldItems;
  const merged = [...oldItems];
  newServerItems.forEach((serverItem) => {
    const index = merged.findIndex(p => p.point_id === serverItem.point_id);
    if (index !== -1) {
      // Глубокое слияние для точки (например, чтобы не потерять detail, если он есть локально)
      merged[index] = { 
        ...merged[index], 
        ...serverItem,
        detail: serverItem.detail || merged[index].detail 
      };
    } else {
      merged.push(serverItem);
    }
  });
  return merged;
};

// ==========================================
// 2. УНИВЕРСАЛЬНЫЙ ХУК СПИСКОВ (Generic)
// ==========================================

// 🔥 ИЗМЕНЕНО: добавлен дженерик <T>, чтобы хук работал и с AppRoute, и с AppRoutePoint
const useListWithLocalFirst = <T,>(
  kind: string,
  queryKey: string[],
  endpoint: string,
  getLocal: () => T[],
  mergeFn: (oldData: T[], newData: T[]) => T[]
) => {
  const queryClient = useQueryClient();

  return useQuery<T[], ApiError>({
    queryKey,
    queryFn: async () => {
      let serverData: T[];
      try {
        const response = await api.get<T[]>(endpoint);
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

      queryClient.setQueryData<T[]>(queryKey, (oldData) =>
        mergeFn(oldData ?? getLocal(), serverData)
      );

      return queryClient.getQueryData<T[]>(queryKey) ?? serverData;
    },
    initialData: () => getLocal(),
    staleTime: 0,
  });
};

// ==========================================
// 3. ХУКИ СПИСКОВ
// ==========================================

export const useRoutes = () =>
  useListWithLocalFirst<AppRoute>('routes', ['routes'], '/api2.php?type=route', getLocalRoutes, mergeArrays);

export const useTours = () =>
  useListWithLocalFirst<AppRoute>('tours', ['tours'], '/api2.php?type=tour', getLocalTours, mergeArrays);

// 🔥 НОВОЕ: хук для получения общего списка точек
export const usePoints = () =>
  useListWithLocalFirst<AppRouteUnit>('points', ['points'], '/api2.php?type=points', getLocalPoints, mergePointsArrays);


// ==========================================
// 4. ХУКИ ОДИНОЧНЫХ ЗАПИСЕЙ (ПО ID)
// ==========================================

export const useRouteById = (id: string | undefined) => {
  return useQuery<AppRoute, ApiError>({
    queryKey: ['routes', id],
    queryFn: async () => {
      if (!id) throw new Error('ID is required');
      const localRoute = getLocalRoutes().find(r => r.id === id);
      try {
        const response = await api.get<AppRoute>(`/api2.php?type=route&id=${id}`);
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

// 🔥 НОВОЕ: хук для получения одной конкретной точки по ID
export const usePointById = (id: string | undefined) => {
  return useQuery<AppRouteUnit, ApiError>({
    queryKey: ['points', id],
    queryFn: async () => {
      if (!id) throw new Error('ID is required');
      const localPoint = getLocalPoints().find(p => p.point_id === id);
      
      try {
        const response = await api.get<AppRouteUnit>(`/api2.php?type=points&id=${id}`);
        const serverData = unwrapResponse(response);
        
        if (!serverData || typeof serverData !== 'object') {
          if (localPoint) return localPoint;
          throw new Error('No data received from server and no local fallback');
        }

        // Простое слияние для точки
        return { ...localPoint, ...serverData, detail: serverData.detail || localPoint?.detail } as AppRouteUnit;
      } catch (error) {
        if (localPoint) return localPoint;
        throw error;
      }
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

// ==========================================
// 5. УДОБНЫЕ ХУКИ ДЛЯ ТОЧЕК ВНУТРИ МАРШРУТОВ/ТУРОВ
// ==========================================

export const useRoutePoints = (id: string | undefined) => {
  const { data: route, ...rest } = useRouteById(id);
  return { points: route?.points ?? [], ...rest };
};

export const useTourPoints = (id: string | undefined) => {
  const { data: route, ...rest } = useTourById(id);
  return { points: route?.points ?? [], ...rest };
};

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

// ==========================================
// 6. МУТАЦИИ (БРОНИРОВАНИЕ)
// ==========================================

export interface BookingData {
  tourId: string;
  fullName: string;
  phone: string;
  date: string;
  time: string;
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