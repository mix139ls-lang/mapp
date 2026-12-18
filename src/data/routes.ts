// types.ts

/**
 * Единая сущность "точка" (объединяет старые структуры Point / Unit).
 * Правила полей:
 *  - title/name -> name
 *  - id/point_id -> id
 *  - full_name и name остаются двумя разными полями
 */
export interface Point {
  id?: string;            // был "id" / "point_id"
  lat: number;
  lon: number;
  name?: string;          // был "title" / "name"
  description?: string;
  full_name?: string;     // отдельное поле (не сливается с name)
  text?: string;          // из старой PointDetail
  image?: string;         // из старой PointDetail
  audioUrl?: string;      // из старой PointDetail
  detail?: PointDetail;   // Заменяет detailId. Если есть — показываем кнопку.
}

/** Детали точки (подсказка в баллоне карты, экран деталей) */
export interface PointDetail {
  id?: string;
  title: string;
  text: string;
  image: string;
  audioUrl?: string;
}

export interface TourTimeSlot {
  date: string;      // Формат "YYYY-MM-DD"
  times: string[];   // Массив доступных времён, например ["10:00", "14:00", "18:00"]
}

export interface AppRoute {
  id: string;
  name: string;
  description: string;
  image?: string;
  points: Point[];
  availableSlots?: TourTimeSlot[];
}

export interface ApiError {
  message: string;
  status?: number;
}

// data.ts
export const routesData: AppRoute[] = [
  {
    id: '1',
    name: 'Исторический центр Москвы',
    description: 'Кремль, Красная площадь и Зарядье',
    points: [
      { 
        id: 'p1-1',
        lat: 55.75179553031923, 
        lon: 37.620515646495605, 
        name: 'Московский Кремль', 
        description: 'Главная крепость России (точка у Боровицкой площади)',
        detail: {
          title: 'Московский Кремль',
          text: 'Перед вами возвышается сердце российской государственности...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Moscow_Kremlin_from_Bolshoy_Kamenny_Bridge.jpg/800px-Moscow_Kremlin_from_Bolshoy_Kamenny_Bridge.jpg',
          audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        }
      },
      { 
        id: 'p1-2',
        lat: 55.75355628837991, 
        lon: 37.622575583019035, 
        name: 'Красная площадь', 
        description: 'Сердце Москвы (точка со стороны улицы Варварка)',
        detail: {
          title: 'Красная площадь',
          text: 'Вы вышли на главную сцену страны. Красная площадь...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Red_Square_Moscow_2013.JPG/800px-Red_Square_Moscow_2013.JPG'
        }
      },
      { 
        id: 'p1-3',
        lat: 55.74989538720536, 
        lon: 37.62868079788458, 
        name: 'Парк Зарядье', 
        description: 'Современный парк с парящим мостом (точка на Москворецкой набережной)'
        // Свойство detail отсутствует -> кнопки не будет
      },
      { 
        id: 'p1-4',
        lat: 55.752307383808194, 
        lon: 37.624093927925124, 
        name: 'Храм Василия Блаженного', 
        description: 'Всемирно известный памятник русской архитектуры',
        detail: {
          title: 'Храм Василия Блаженного',
          text: 'Перед вами один из самых узнаваемых символов России...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Saint_Basil%27s_Cathedral_in_Moscow.jpg/800px-Saint_Basil%27s_Cathedral_in_Moscow.jpg'
        }
      },
      { 
        id: 'p1-5',
        lat: 55.754864054712456, 
        lon: 37.6186128529989, 
        name: 'Государственный исторический музей', 
        description: 'Крупнейший национальный исторический музей России',
        detail: {
          title: 'Государственный исторический музей',
          text: 'Вы стоите перед величественным зданием в псевдорусском стиле...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/State_Historical_Museum_Moscow.jpg/800px-State_Historical_Museum_Moscow.jpg'
        }
      }
    ]
  },
  /*{
    id: '2',
    name: 'Грослинденау',
    description: 'поселок',
    points: [
      { 
        id: 'p2-1',
        lat: 54.63008244837772, 
        lon: 20.884003954642065, 
        name: 'Завод тех тюб', 
        description: 'большое предприятие',
        detail: {
          title: '11111-11111',
          text: 'Внутри современных цехов гудят станки...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/State_Historical_Museum_Moscow.jpg/800px-State_Historical_Museum_Moscow.jpg'
        }
      },
      { 
        id: 'p2-2',
        lat: 54.629029903282024, 
        lon: 20.884425437697747, 
        name: 'Перекресток', 
        description: 'опасный',
        detail: {
          title: '22222-22222',
          text: 'Перекрёсток — это место пересечения, примыкания...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/State_Historical_Museum_Moscow.jpg/800px-State_Historical_Museum_Moscow.jpg'
        }
      },
      { 
        id: 'p2-3',
        lat: 54.626963210931706, 
        lon: 20.88974552396049, 
        name: 'Детский сад', 
        description: 'красивый',
        detail: {
          title: '33333-33333',
          text: 'Детский сад — это первый шаг ребёнка в самостоятельную жизнь...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/State_Historical_Museum_Moscow.jpg/800px-State_Historical_Museum_Moscow.jpg'
        }
      }
    ]
  },*/
  {
    id: '3',
    name: 'Текстовый маршрут',
    description: 'Простой текстовый маршрут',
    points: []
  }
];



export const toursData: AppRoute[] = [
  {
    id: '3',
    name: 'Текстовая экскурсия',
    description: 'Простой текстовый маршрут',
    points: []
  }
];
