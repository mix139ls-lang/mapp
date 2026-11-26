import type { AppRoute } from '../../data/routes'; // Убедитесь, что путь к типам верный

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
        let content = '<div style="font-family: sans-serif; max-width: 200px;">';
        content += '<strong style="font-size: 14px;">' + point.title + '</strong>';
        content += '<div style="font-size: 12px; margin-top: 4px; color: #555;">' + point.description + '</div>';
        
        // НОВОЕ: Проверяем наличие объекта detail, а не detailId
        if (point.detail) {
          // Передаем индекс точки, чтобы RN знал, какой элемент массива открывать
          content += '<button class="detail-btn" onclick="openDetail(' + index + ')">Подробнее</button>';
        }
        
        content += '</div>';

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
      console.log('📍 Координаты для маршрута:', JSON.stringify(coords));

      if (coords.length < 2) {
        console.log('ℹ️ Меньше 2 точек, маршрут не нужен');
        return;
      }

      console.log('🚶 Строим пешеходный маршрут...');

      ymaps.route(coords, {
        multiRoute: true,
        routingMode: 'pedestrian'
      }).then(function (multiRoute) {
        console.log('✅ MultiRoute получен');

        try {
          multiRoute.options.set({
            wayPointVisible: false,
            viaPointVisible: false,
            reverseGeocoding: false,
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
            const count = routes && routes.getLength ? routes.getLength() : 0;
            
            if (!count) return; 

            finished = true;

            const active = multiRoute.getActiveRoute && multiRoute.getActiveRoute();
            
            // Стилизуем каждый вариант маршрута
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

            // Масштабируем карту по границам маршрута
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

        // Проверка на случай, если маршрут построился мгновенно
        handleReady();

      }).catch(function (error) {
        console.error('❌ Ошибка ymaps.route:', error.message || error);
        drawFallbackRoute(coords);
      });
    }
  `;

  // 3. Fallback функция для прямых линий (если API маршрутизации упал)
  const fallbackRouteFunc = `
    function drawFallbackRoute(coords) {
      try {
        console.log('⚠️ Используем fallback: прямые линии');
        const fallbackLine = new ymaps.Polyline(coords, {}, {
          strokeColor: 'FF6600',
          strokeWidth: 4,
          strokeOpacity: 0.8,
          strokeStyle: 'dash'
        });
        map.geoObjects.add(fallbackLine);
        
        const bounds = fallbackLine.geometry.getBounds();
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
          console.log('📍 Позиция пользователя обновлена');
        }
      } catch (err) {
        console.error('Ошибка обновления позиции:', err);
      }
    };
  `;

  // 5. Функция открытия деталей (теперь принимает INDEX)
  const openDetailFunc = `
    window.openDetail = function(index) {
      if (window.ReactNativeWebView) {
        // Отправляем индекс точки и её title для надежности
        const point = routeData.points[index];
        window.ReactNativeWebView.postMessage(JSON.stringify({ 
          type: 'OPEN_DETAIL', 
          index: index,
          title: point ? point.title : 'Unknown'
        }));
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
        body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
        .detail-btn {
          display: inline-block;
          margin-top: 8px;
          padding: 6px 12px;
          background-color: #007AFF;
          color: white;
          text-decoration: none;
          border-radius: 4px;
          font-family: sans-serif;
          font-size: 13px;
          cursor: pointer;
          border: none;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }
        .detail-btn:active {
          background-color: #0056b3;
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