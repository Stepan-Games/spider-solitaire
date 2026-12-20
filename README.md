# Паук — пасьянс (v0.6 Vintage)
Независимый браузерный прототип. Без сервера, учётных записей и рекламы.

## GitHub Pages
1. Создать публичный репозиторий `spider-solitaire`.
2. Загрузить содержимое этой папки в корень репозитория (index.html в корне).
3. Settings → Pages → Source: Deploy from a branch → main → / (root) → Save.
4. После публикации открыть ссылку, указанную GitHub в Settings → Pages.

## Локальный запуск
```sh
python3 -m http.server 8000
```
Открыть http://localhost:8000. Простое открытие HTML двойным щелчком может не работать из-за ES-модулей.

## Проверка
```sh
node --test tests/*.test.mjs
```
Движок: engine.mjs. Интерфейс: app.mjs, index.html, style.css. Графика: court-art.webp, icon.svg. 
Сохранение партий — localStorage. Случайные раздачи не гарантированно решаемы. Работа PWA зависит от браузера.
