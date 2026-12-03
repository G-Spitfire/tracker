# Ритм

- `app.js` — логика приложения; `styles.css` — стили экранов.
- `assets/icons.js` — локальные иконки.
- `tests/` — проверки расчетов, разметки, сохранения данных и офлайн-запуска.

## Совместимость с установленным приложением

В корне репозитория остаются точки входа: `ritm-v0.1.html`, `ritm.webmanifest`, `ritm-sw.js`, `ritm-version.json` и значки установки. Адрес запуска, идентификатор приложения и ключ localStorage `ritm-proto-01` не меняются. Корневые `ritm-design.css` и `ritm-icons.js` оставлены для старых HTML-страниц, которые ещё могут быть закешированы; текущая версия загружает единый `ritm/styles.css` и `ritm/assets/icons.js`. Старый `ritm/assets/design.css` сохранён для совместимости.

После первой успешной загрузки приложение открывается без сети. Резервные копии экспортируются в JSON через настройки.

Перед публикацией проверяем сохранность прежних записей, офлайн-запуск и отображение в Chromium/WebKit. Обновление установленного PWA на реальном iPhone проверяется отдельно.

### History 0.4.0
Scroll weekly trends and daily activity horizontally. Select a habit by name to view its weekly volume and historical targets. Free habits are excluded from overall plan completion.
