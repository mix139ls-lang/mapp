import type { AppRoute } from '../../data/routes';

export const generateSimpleMapHtml = (apiKey: string, routeData: AppRoute): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <script src="https://api-maps.yandex.ru/2.1/?apikey=${apiKey}&lang=ru_RU"></script>
      <style>
        body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        const routeData = ${JSON.stringify(routeData)};
        let map;

        function initMap() {
          // 1. Инициализация карты
          map = new ymaps.Map("map", {
            center: [routeData.points[0].lat, routeData.points[0].lon],
            zoom: 14,
            controls: ['zoomControl'] // Только зум
          });

          // 2. Добавляем простые цветные маркеры
          routeData.points.forEach((point, index) => {
            const isStart = index === 0;
            const isEnd = index === routeData.points.length - 1;
            const color = isStart ? '#00AA00' : isEnd ? '#FF0000' : '#007AFF';

            const placemark = new ymaps.Placemark(
              [point.lat, point.lon],
              { hintContent: point.title }, // Всплывающая подсказка при нажатии/удержании
              { 
                preset: 'islands#blueHomeIcon',
                iconColor: color
              }
            );
            map.geoObjects.add(placemark);
          });

          // 3. Строим маршрут
          buildRoute();
        }

        function buildRoute() {
          const coords = routeData.points.map(p => [p.lat, p.lon]);
          if (coords.length < 2) return;

          ymaps.route(coords, {
            multiRoute: true,
            routingMode: 'pedestrian'
          }).then(function (multiRoute) {
            let drawn = false;

            // Рекурсивный сбор геометрии (проверенный способ без лишних пинов)
            function collectLines(obj, depth, out) {
              if (!obj || depth > 6) return;
              try {
                const g = obj.geometry;
                if (g && g.getType && g.getType() === 'LineString') {
                  const c = g.getCoordinates();
                  if (c && c.length > 1) out.push(c);
                }
              } catch (e) {}
              ['getSegments', 'getPaths', 'getRoutes'].forEach(function (m) {
                try {
                  if (typeof obj[m] !== 'function') return;
                  const col = obj[m]();
                  if (col && col.each) {
                    col.each(function (child) { collectLines(child, depth + 1, out); });
                  }
                } catch (e) {}
              });
            }

            function drawRoute() {
              if (drawn) return;
              try {
                const routes = multiRoute.getRoutes();
                const count = routes && routes.getLength ? routes.getLength() : 0;
                if (!count) return;

                const active = multiRoute.getActiveRoute && multiRoute.getActiveRoute();
                const target = active || routes.get(0);
                if (!target) return;

                const lines = [];
                collectLines(target, 0, lines);

                if (!lines.length) return;
                drawn = true;

                let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;

                lines.forEach(function (line) {
                  const polyline = new ymaps.Polyline(line, {}, {
                    strokeColor: '00AA00',
                    strokeWidth: 6,
                    strokeOpacity: 0.5,
                    strokeStyle: 'shortdot'
                  });
                  map.geoObjects.add(polyline);

                  line.forEach(function (pt) {
                    if (pt[0] < minLat) minLat = pt[0];
                    if (pt[0] > maxLat) maxLat = pt[0];
                    if (pt[1] < minLon) minLon = pt[1];
                    if (pt[1] > maxLon) maxLon = pt[1];
                  });
                });

                // Масштабируем карту, чтобы вместить весь маршрут
                map.setBounds([[minLat, minLon], [maxLat, maxLon]], {
                  checkZoomRange: true,
                  zoomMargin: 40
                });

              } catch (err) {
                if (!drawn) { drawn = true; drawFallbackRoute(coords); }
              }
            }

            multiRoute.events.add('update', drawRoute);
            multiRoute.events.add('error', function() { 
              if (!drawn) { drawn = true; drawFallbackRoute(coords); } 
            });
            
            drawRoute();

            // Страховка на случай долгого ответа
            setTimeout(function () { 
              if (!drawn) { drawn = true; drawFallbackRoute(coords); } 
            }, 5000);

          }).catch(function () {
            drawFallbackRoute(routeData.points.map(p => [p.lat, p.lon]));
          });
        }

        function drawFallbackRoute(coords) {
          try {
            const fallbackLine = new ymaps.Polyline(coords, {}, {
              strokeColor: 'FF6600',
              strokeWidth: 4,
              strokeOpacity: 0.7,
              strokeStyle: 'dash'
            });
            map.geoObjects.add(fallbackLine);
            const bounds = fallbackLine.geometry.getBounds();
            if (bounds) {
              map.setBounds(bounds, { checkZoomRange: true, zoomMargin: 40 });
            }
          } catch (err) {
            console.error('Fallback error:', err);
          }
        }

        // Запуск
        ymaps.ready(initMap);
      </script>
    </body>
    </html>
  `;
};