import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiError, AppRoute, Point, PointDetail } from '../data/routes';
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

/**
 * Нормализация "сырой" точки из API к единой структуре Point:
 *  - point_id -> id
 *  - title    -> name
 */
const normalizePoint = (raw: any): Point => {
  if (!raw || typeof raw !== 'object') return raw as Point;
  const { point_id, title, ...rest } = raw;
  return {
    ...rest,
    id: rest.id ?? point_id,
    name: rest.name ?? title,
  } as Point;
};

/** Мерж двух точек по id (серверные поля приоритетны, detail не теряем) */
const mergePointById = (localPoint: Point | undefined, serverPoint: Point): Point => {
  if (!localPoint) return serverPoint;
  return {
    ...localPoint,
    ...serverPoint,
    detail: serverPoint.detail || localPoint.detail,
  };
};

/**
 * Объединение массивов точек по id (без поиска по индексу).
 * Локальные точки, отсутствующие на сервере, сохраняются.
 */
const mergePointsById = (localPoints: Point[] | undefined, serverPoints: any): Point[] => {
  const locals = Array.isArray(localPoints) ? localPoints : [];
  if (!Array.isArray(serverPoints)) return locals;

  const normalizedServer = serverPoints.map(normalizePoint);
  const merged = normalizedServer.map((sp: Point) =>
    mergePointById(locals.find((lp) => lp.id && sp.id && lp.id === sp.id), sp),
  );

  // Добавляем локальные точки, которых нет в серверном ответе
  locals.forEach((lp) => {
    if (lp.id && !normalizedServer.some((sp: Point) => sp.id === lp.id)) {
      merged.push(lp);
    }
  });

  return merged;
};

const mergeSingleItem = (localItem: AppRoute | undefined, serverData: any): AppRoute => {
  if (!serverData || typeof serverData !== 'object') {
    if (!localItem) throw new Error('mergeSingleItem: и local, и server данные отсутствуют');
    return localItem;
  }

  if (!localItem) {
    return {
      ...(serverData as AppRoute),
      points: Array.isArray(serverData.points) ? serverData.points.map(normalizePoint) : [],
    };
  }

  return {
    ...localItem,
    ...serverData,
    points: mergePointsById(localItem.points, serverData.points),
  };
};

const mergeArrays = (oldItems: AppRoute[], newServerItems: AppRoute[]): AppRoute[] => {
  if (!Array.isArray(newServerItems)) return oldItems;

  const merged = [...oldItems];
  newServerItems.forEach((serverItem) => {
    const index = merged.findIndex(r => r.id === serverItem.id);
    if (index !== -1) {
      const localItem = merged[index];
      merged[index] = {
        ...localItem,
        ...serverItem,
        points: mergePointsById(localItem.points, (serverItem as any).points),
      };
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
// 4. ХУКИ ТОЧЕК (единый эндпоинт /api2.php?type=points)
// ==========================================

/**
 * Точки маршрута/экскурсии. Запрос идёт к одному эндпоинту
 * "/api2.php?type=points" с дополнительным параметром route_id.
 * Сначала сразу отдаются локальные точки, серверные подтягиваются
 * асинхронно и мержатся по point.id — список перерисовывается сам.
 */
const usePoints = (
  kind: 'routes' | 'tours',
  routeId: string | undefined,
  getLocal: () => AppRoute[],
) => {
  const queryClient = useQueryClient();

  return useQuery<Point[], ApiError>({
    queryKey: ['points', kind, routeId],
    queryFn: async () => {
      if (!routeId) return [];

      const localPoints = getLocal().find(r => r.id === routeId)?.points ?? [];

      let serverPoints: any = null;
      try {
        const response = await api.get(`/api2.php?type=points&route_id=${routeId}`);
        serverPoints = unwrapResponse(response);
      } catch (error) {
        console.error(`❌ [usePoints:${kind}] Ошибка сети, fallback на локальные точки.`, error);
      }

      const merged = mergePointsById(localPoints, serverPoints);

      // Обновляем кэш — подписанные компоненты перерисуются автоматически.
      queryClient.setQueryData<Point[]>(['points', kind, routeId], merged);
      return merged;
    },
    initialData: () => (routeId ? getLocal().find(r => r.id === routeId)?.points ?? [] : []),
    enabled: !!routeId,
    staleTime: 0,
  });
};

/**
 * Публичные хуки точек — тонкие обёртки над ЕДИНСТВЕННЫМ `usePoints`.
 * Реализация не дублируется: различается только источник локальных данных.
 */
export const useRoutePoints = (routeId: string | undefined) =>
  usePoints('routes', routeId, getLocalRoutes);

export const useTourPoints = (routeId: string | undefined) =>
  usePoints('tours', routeId, getLocalTours);

// ==========================================
// 5. ХУКИ ДЕТАЛЕЙ ТОЧКИ (поиск ТОЛЬКО по point.id)
// ==========================================

/** Поиск точки по её id внутри смерженного набора (локальные + серверные) */
const findPointById = (
  routeId: string | undefined,
  pointId: string | undefined,
  getLocal: () => AppRoute[],
): Point | undefined => {
  if (!routeId || !pointId) return undefined;
  const localPoints = getLocal().find(r => r.id === routeId)?.points ?? [];
  return localPoints.find(p => p.id === pointId);
};

/** Из точки единой структуры извлекаем детали (detail или поля самой точки) */
const extractDetail = (point: Point): PointDetail | null => {
  if (point.detail) return point.detail;
  if (point.text) {
    return {
      id: point.id,
      title: point.name ?? '',
      text: point.text,
      image: point.image ?? '',
      audioUrl: point.audioUrl,
    };
  }
  return null;
};

const usePointDetailByKind = (
  kind: 'routes' | 'tours',
  routeId: string | undefined,
  pointId: string | undefined,
  getLocal: () => AppRoute[],
) => {
  const { data: points } = usePoints(kind, routeId, getLocal);

  return useQuery<PointDetail, ApiError>({
    queryKey: ['pointDetail', kind, routeId, pointId],
    queryFn: async () => {
      if (!routeId || !pointId) throw new Error('routeId и pointId обязательны');

      // 1. Ищем точку по id среди уже смерженных (локальные + серверные) точек
      const point = points?.find(p => p.id === pointId) ?? findPointById(routeId, pointId, getLocal);
      if (point) {
        const detail = extractDetail(point);
        if (detail) return detail;
      }

      // 2. Fallback: запрос к тому же эндпоинту points с фильтром по point_id
      const response = await api.get(`/api2.php?type=points&route_id=${routeId}&point_id=${pointId}`);
      const data = unwrapResponse(response);
      const arr: any[] = Array.isArray(data) ? data : data ? [data] : [];
      const serverPoint = arr.map(normalizePoint).find((p: Point) => p.id === pointId);
      if (serverPoint) {
        const detail = extractDetail(serverPoint);
        if (detail) return detail;
      }

      throw new Error('No detail data found');
    },
    enabled: !!routeId && !!pointId,
  });
};

export const usePointDetail = (routeId: string | undefined, pointId: string | undefined) =>
  usePointDetailByKind('routes', routeId, pointId, getLocalRoutes);

export const useTourPointDetail = (tourId: string | undefined, pointId: string | undefined) =>
  usePointDetailByKind('tours', tourId, pointId, getLocalTours);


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
