import type { AppRoute } from '../../data/routes';

export const generateMapHtml = (apiKey: string, routeData: AppRoute): string => {
  // 1. Функция инициализации карты и добавления точек
  const initMapFunc = `
    function initMap() {
      console.log('✅ Яндекс API загружен');

      map = new ymaps.Map("map", {
        center: [routeData.points[0].lat, routeData.points[0].lon],
        zoom: 14,
        controls: ['zoomControl']
      });

      // Добавляем маркеры точек
      routeData.points.forEach((point, index) => {
        let content = '<strong>' + point.title + '</strong><br>' + point.description;
        
        if (point.detailId) {
          content += '<br><button class="detail-btn" onclick="openDetail(\\'' + point.detailId + '\\')">Подробнее</button>';
        }

        const placemark = new ymaps.Placemark(
          [point.lat, point.lon],
          { balloonContent: content },
          { 
            preset: 'islands#blueCircleDotIcon',
            iconColor: index === 0 ? '#00AA00' : index === routeData.points.length - 1 ? '#FF0000' : '#007AFF'
          }
        );
        map.geoObjects.add(placemark);
        console.log('➕ Маркер добавлен:', point.title);
      });

      // Строим маршрут
      buildRoute();
    }
  `;

  const buildRouteFunc = `
    function buildRoute() {
    const coords = routeData.points.map(p => [p.lat, p.lon]);
    console.log('📍 Координаты:', JSON.stringify(coords));

    if (coords.length < 2) {
      console.log('ℹ️ Меньше 2 точек, маршрут не нужен');
      return;
    }

    console.log('🚶 Строим пешеходный маршрут...');

    ymaps.route(coords, {
      multiRoute: true,
      routingMode: 'pedestrian'   // 🔑 именно routingMode, не router
    }).then(function (multiRoute) {
      console.log('✅ MultiRoute получен');

      // Убираем дубли точек и задаём стиль линий
      try {
        multiRoute.options.set({
          wayPointVisible: false,      // скрыть свои маркеры старта/финиша
          viaPointVisible: false,      // скрыть свои маркеры промежуточных точек
          reverseGeocoding: false,     // не подменять координаты адресами
          routeActiveStrokeColor: '00AA00',
          routeActiveStrokeWidth: 6,
          routeActiveStrokeOpacity: 0.9,
          routeStrokeColor: '66BB66',
          routeStrokeWidth: 4,
          routeStrokeOpacity: 0.5,
          boundsAutoApply: true,
          zoomMargin: 50
        });
      } catch (err) {
        console.error('Ошибка настройки опций:', err.message || err);
      }

      map.geoObjects.add(multiRoute);

      let finished = false;

      function handleReady() {
        if (finished) return;

        try {
          const routes = multiRoute.getRoutes();
          // 🔑 это коллекция, а не массив
          const count = routes && routes.getLength ? routes.getLength() : 0;
          console.log('📊 Вариантов маршрута:', count);

          if (!count) return; // ждём следующего update

          finished = true;

          const active = multiRoute.getActiveRoute && multiRoute.getActiveRoute();
          routes.each(function (route, index) {
            try {
              const isActive = active ? route === active : index === 0;
              route.options.set({
                strokeColor: isActive ? '00AA00' : '66BB66',
                strokeWidth: isActive ? 6 : 4,
                strokeOpacity: isActive ? 0.9 : 0.5
              });
            } catch (err) {
              console.error('Стилизация варианта ' + index + ':', err.message || err);
            }
          });

          const bounds = multiRoute.getBounds();
          if (bounds) {
            map.setBounds(bounds, { checkZoomRange: true, zoomMargin: 50 });
          }

          console.log('✅ Пешеходный маршрут отрисован');
        } catch (err) {
          console.error('❌ Ошибка обработки маршрута:', err.message || err);
          if (!finished) {
            finished = true;
            map.geoObjects.remove(multiRoute);
            drawFallbackRoute(coords);
          }
        }
      }

      function handleError(event) {
        if (finished) return;
        finished = true;
        const msg = (event && event.get && (event.get('message') || event.get('error'))) || 'unknown';
        console.error('❌ Ошибка построения:', msg);
        map.geoObjects.remove(multiRoute);
        drawFallbackRoute(coords);
      }

      multiRoute.events.add('update', handleReady);
      multiRoute.events.add('error', handleError);

      // если маршруты уже готовы к моменту подписки
      handleReady();

    }).catch(function (error) {
      console.error('❌ Ошибка ymaps.route:', error.message || error);
      drawFallbackRoute(coords);
    });
  }
  
  
  
  function renderRoute(multiRoute, color) {
    const routes = multiRoute.getRoutes();
    console.log(\`Количество вариантов: \${routes.length}\`);
    
    routes.forEach((route, index) => {
      try {
        route.getPaths().options.set({
          strokeColor: index === 0 ? color : '66BB66',
          strokeWidth: index === 0 ? 6 : 4,
          opacity: index === 0 ? 0.9 : 0.6
        });
      } catch (err) {
        console.error('Ошибка стилизации:', err);
      }
    });
    
    map.geoObjects.add(multiRoute);
    
    try {
      //const bounds = multiRoute.getBounds();
      if (bounds) {
        map.setBounds(bounds, { checkZoomRange: true, zoomMargin: 50 });
      }
    } catch (err) {
      console.error('Ошибка масштабирования:', err);
    }
  }
  
  function getDistance(coord1, coord2) {
    const R = 6371000;
    const lat1 = coord1[0] * Math.PI / 180;
    const lat2 = coord2[0] * Math.PI / 180;
    const dLat = (coord2[0] - coord1[0]) * Math.PI / 180;
    const dLon = (coord2[1] - coord1[1]) * Math.PI / 180;
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    return R * c;
  }
`;

  // 3. Fallback функция для прямых линий
  const fallbackRouteFunc = `
    function drawFallbackRoute(coords) {
      try {
        const fallbackLine = new ymaps.Polyline(coords, {}, {
          strokeColor: 'FF6600',
          strokeWidth: 4,
          strokeOpacity: 0.8,
          strokeStyle: 'dash'
        });
        map.geoObjects.add(fallbackLine);
        
        //const bounds = fallbackLine.geometry.getBounds();
        if (bounds) {
          map.setBounds(bounds, { checkZoomRange: true, zoomMargin: 50 });
        }
        console.log('✅ Прямые линии нарисованы');
      } catch (err) {
        console.error('❌ Критическая ошибка в fallback:', err);
      }
    }
  `;

  // 4. Функция обновления позиции пользователя
  const updateUserPositionFunc = `
    window.updateUserPosition = function(lat, lon) {
      if (!map) {
        console.warn('Карта еще не инициализирована');
        return;
      }

      try {
        if (userMarker) {
          userMarker.geometry.setCoordinates([lat, lon]);
        } else {
          userMarker = new ymaps.Placemark(
            [lat, lon],
            { hintContent: 'Вы здесь' },
            { preset: 'islands#redCircleDotIcon', zIndex: 2000 }
          );
          map.geoObjects.add(userMarker);
          console.log('📍 Позиция пользователя:', lat, lon);
        }
      } catch (err) {
        console.error('Ошибка обновления позиции:', err);
      }
    };
  `;

  // 5. Функция открытия деталей
  const openDetailFunc = `
    window.openDetail = function(id) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'OPEN_DETAIL', id: id }));
      } else {
        console.warn('ReactNativeWebView не найден');
      }
    };
  `;

  // 6. Перехват логов
  const logInterceptorFunc = `
    (function() {
      const sendToRN = (type, args) => {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: type,
            data: args.map(a => {
              try { return typeof a === 'object' ? JSON.stringify(a) : String(a); }
              catch { return String(a); }
            }).join(' ')
          }));
        }
      };

      const origLog = console.log;
      const origError = console.error;

      console.log = function(...args) {
        origLog.apply(console, args);
        sendToRN('LOG', args);
      };
      console.error = function(...args) {
        origError.apply(console, args);
        sendToRN('ERROR', args);
      };

      window.onerror = function(msg, url, line, col, error) {
        sendToRN('ERROR', ['JS ERROR:', msg, 'at', line + ':' + col]);
      };
    })();
  `;

  // Собираем финальный HTML
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <script src="https://api-maps.yandex.ru/2.1/?apikey=${apiKey}&lang=ru_RU"></script>
      <style>
        body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; }
        .detail-btn {
          display: inline-block;
          margin-top: 8px;
          padding: 6px 12px;
          background-color: #007AFF;
          color: white;
          text-decoration: none;
          border-radius: 4px;
          font-family: sans-serif;
          font-size: 14px;
          cursor: pointer;
          border: none;
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        ${logInterceptorFunc}
        
        const routeData = ${JSON.stringify(routeData)};
        let map;
        let userMarker;

        ${initMapFunc}
        ${buildRouteFunc}
        ${fallbackRouteFunc}
        ${updateUserPositionFunc}
        ${openDetailFunc}

        // Запуск после загрузки API
        ymaps.ready(initMap);
      </script>
    </body>
    </html>
  `;
};