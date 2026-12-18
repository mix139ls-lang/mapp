import type { AppRouteUnit } from '../../data/routes';

export const generateUnitsMapHtml = (apiKey: string, unitsData: AppRouteUnit[]): string => {
  if (!unitsData || unitsData.length === 0) {
    return `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;color:#666;">
        Нет данных для отображения на карте
      </body>
      </html>
    `;
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <script src="https://api-maps.yandex.ru/2.1/?apikey=${apiKey}&lang=ru_RU"></script>
      <style>
        body, html, #map { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
        
        /* 🔥 ПРИНУДИТЕЛЬНОЕ ОГРАНИЧЕНИЕ ШИРИНЫ БАЛУНА ЯНДЕКС.КАРТ */
        .ymaps-2-1-79-balloon__content, 
        .ymaps-balloon__content {
          max-width: 300px !important;
        }

        /* Обертка для нашего контента */
        .balloon-wrapper {
          max-width: 300px;
          word-wrap: break-word; /* Гарантирует перенос длинных слов без выхода за границы */
          overflow-wrap: break-word;
        }

        .balloon-title { font-weight: bold; font-size: 15px; color: #333; margin-bottom: 6px; }
        .balloon-address { font-size: 12px; color: #666; margin-bottom: 8px; }
        .balloon-desc { font-size: 13px; color: #444; line-height: 1.4; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        const unitsData = ${JSON.stringify(unitsData)};
        let map;
      

        function initMap() {
          const firstUnit = unitsData[0];
          map = new ymaps.Map("map", {
            center: [parseFloat(firstUnit.lat) || 55.75, parseFloat(firstUnit.lon) || 37.61],
            zoom: 12,
            controls: ['zoomControl']
          });


          unitsData.forEach((unit, index) => {

            try {

            /*window.ReactNativeWebView.postMessage(JSON.stringify({ 
              type: 'CONSOLE_LOG', 
              step: index,
              unit: unit
            }));*/


            const lat = parseFloat(unit.lat);
            const lon = parseFloat(unit.lon);

            if (isNaN(lat) || isNaN(lon)) return;

            const color = '#007AFF';
            
            const title = unit.full_name || unit.short_name || 'Объект';
            const address = unit.address || '';
            const description = unit.description || unit.full_description || '';

            // 🔥 ФОРМИРУЕМ HTML ДЛЯ БАЛУНА С ОБЕРТКОЙ
            let balloonHtml = '<div class="balloon-wrapper">';
            balloonHtml += '<div class="balloon-title">' + title + '</div>';
            
            if (address) {
              balloonHtml += '<div class="balloon-address">📍 ' + address + '</div>';
            }
            
            if (description) {
              const shortDesc = description.length > 120 ? description.substring(0, 120) + '...' : description;
              balloonHtml += '<div class="balloon-desc">' + shortDesc + '</div>';
              balloonHtml += '<button class="detail-btn" onclick="openDetail(' + unit.point_id + ')">Подробнее</button>';
            }
                
            balloonHtml += '</div>'; // Закрываем balloon-wrapper


            const placemark = new ymaps.Placemark(
              [lat, lon],
              { 
                hintContent: title,
                balloonContent: balloonHtml 
              },
              { 
                preset: 'islands#blueHomeIcon',
                iconColor: color
              }
            );
            
            map.geoObjects.add(placemark);


            } catch (err) {

            window.ReactNativeWebView.postMessage(JSON.stringify({ 
              type: 'WARN', 
              index: index,
              unit: err.message
            }));
            }
          });

          // Автоматически масштабируем карту, чтобы вместить все маркеры
          /*if (map.geoObjects.getLength() > 0) {
            map.setBounds(map.geoObjects.getBounds(), {
              checkZoomRange: true,
              zoomMargin: 50
            });
          }*/
        }

        ymaps.ready(initMap);



        window.openDetail = function(index) {

            window.ReactNativeWebView.postMessage(JSON.stringify({ 
              type: 'WARN', 
              index: 'openDetail',
              unit: index
            }));
try {

          if (window.ReactNativeWebView) {
            // Отправляем индекс точки и её title для надежности
            window.ReactNativeWebView.postMessage(JSON.stringify({ 
              type: 'OPEN_DETAIL', 
              index: index,
            }));
          } else {
            console.warn('ReactNativeWebView не найден');
          }

            } catch (err) {

            window.ReactNativeWebView.postMessage(JSON.stringify({ 
              type: 'WARN', 
              index: index,
              unit: err.message
            }));
            }
        };
      </script>
    </body>
    </html>
  `;
};