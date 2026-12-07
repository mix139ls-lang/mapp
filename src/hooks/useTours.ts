
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

// Определяем тип для тура
export interface Tour {
  id: number;
  title: string;
  description: string;
  duration: string;
  price: number;
  image: string;
  rating: number;
}

// Функция для получения туров с сервера
const fetchTours = async (): Promise<Tour[]> => {
  try {
    const response = await axios.get('https://api.example.com/tours');
    return response.data;
  } catch (error) {
    throw new Error('Не удалось загрузить туры');
  }
};

// Хук для получения туров
export const useTours = () => {
  return useQuery<Tour[], Error>({
    queryKey: ['tours'],
    queryFn: fetchTours,
    staleTime: 5 * 60 * 1000, // 5 минут
    retry: 1,
  });
};
