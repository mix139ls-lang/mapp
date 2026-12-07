// types.ts
export interface PointDetail {
  title: string;
  text: string;
  image: string;
  audioUrl?: string;
}

export interface RoutePoint {
  lat: number;
  lon: number;
  title: string;
  description: string;
  detail?: PointDetail; // Заменяет detailId. Если есть — показываем кнопку.
}
// Добавьте новый тип
export interface TourTimeSlot {
  date: string;      // Формат "YYYY-MM-DD"
  times: string[];   // Массив доступных времён, например ["10:00", "14:00", "18:00"]
}

// Расширьте тип AppRoute (или создайте отдельный Tour)
export interface AppRoute {
  id: string;
  name: string;
  description: string;
  image?: string;
  points: RoutePoint[];
  availableSlots?: TourTimeSlot[]; // 👈 НОВОЕ ПОЛЕ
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
        lat: 55.75179553031923, 
        lon: 37.620515646495605, 
        title: 'Московский Кремль', 
        description: 'Главная крепость России (точка у Боровицкой площади)',
        detail: {
          title: 'Московский Кремль',
          text: 'Перед вами возвышается сердце российской государственности...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Moscow_Kremlin_from_Bolshoy_Kamenny_Bridge.jpg/800px-Moscow_Kremlin_from_Bolshoy_Kamenny_Bridge.jpg',
          audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        }
      },
      { 
        lat: 55.75355628837991, 
        lon: 37.622575583019035, 
        title: 'Красная площадь', 
        description: 'Сердце Москвы (точка со стороны улицы Варварка)',
        detail: {
          title: 'Красная площадь',
          text: 'Вы вышли на главную сцену страны. Красная площадь...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Red_Square_Moscow_2013.JPG/800px-Red_Square_Moscow_2013.JPG'
        }
      },
      { 
        lat: 55.74989538720536, 
        lon: 37.62868079788458, 
        title: 'Парк Зарядье', 
        description: 'Современный парк с парящим мостом (точка на Москворецкой набережной)'
        // Свойство detail отсутствует -> кнопки не будет
      },
      { 
        lat: 55.752307383808194, 
        lon: 37.624093927925124, 
        title: 'Храм Василия Блаженного', 
        description: 'Всемирно известный памятник русской архитектуры',
        detail: {
          title: 'Храм Василия Блаженного',
          text: 'Перед вами один из самых узнаваемых символов России...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Saint_Basil%27s_Cathedral_in_Moscow.jpg/800px-Saint_Basil%27s_Cathedral_in_Moscow.jpg'
        }
      },
      { 
        lat: 55.754864054712456, 
        lon: 37.6186128529989, 
        title: 'Государственный исторический музей', 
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
        lat: 54.63008244837772, 
        lon: 20.884003954642065, 
        title: 'Завод тех тюб', 
        description: 'большое предприятие',
        detail: {
          title: '11111-11111',
          text: 'Внутри современных цехов гудят станки...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/State_Historical_Museum_Moscow.jpg/800px-State_Historical_Museum_Moscow.jpg'
        }
      },
      { 
        lat: 54.629029903282024, 
        lon: 20.884425437697747, 
        title: 'Перекресток', 
        description: 'опасный',
        detail: {
          title: '22222-22222',
          text: 'Перекрёсток — это место пересечения, примыкания...',
          image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/State_Historical_Museum_Moscow.jpg/800px-State_Historical_Museum_Moscow.jpg'
        }
      },
      { 
        lat: 54.626963210931706, 
        lon: 20.88974552396049, 
        title: 'Детский сад', 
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