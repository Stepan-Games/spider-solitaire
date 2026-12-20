# Паук — пасьянс (v0.14 Audited Classic Typography)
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

## v0.8 verification
Engine: five automated tests passed; app syntax checked. Browser interaction test could not run because Chromium blocked local navigation. Pointer timing, touch behavior, visual quality and frame rate remain unverified. Invalid drops animate back in 160 ms; valid drops currently render immediately. Mouse gesture classification threshold 1 px, touch 4 px; visual ghost is created on pointerdown.

## v0.10 Professional Materials
Real color maps from ambientCG and Poly Haven replace procedural felt and wood. Local 2K WebP files; approved paper and gameplay unchanged. See assets/licenses/materials.md. Upload all project files to the repository root. Old unused assets may be removed from GitHub after deployment.

## v0.11
Fine Grained Wood single viewport background; magnetic drop uses leading card overlap and 8–12px tolerance, legal moves only.

## v0.12
Fixed viewport wood layer, horizontal photographic grain, fixed statistics grid and monospace counters. System serif fallback; external font downloads unavailable. Card and drag code unchanged.

## v0.13
Local WOFF2 typography; no changes to engine or drag code. Browser visual acceptance pending.

## v0.14
Full audit of the supplied font library: seven families, 73 unique font files. Natural EB Garamond SemiBold card indices, retained Cormorant Garamond headings and PT Serif controls/statistics. Four local preloaded WOFF2 faces. No changes to engine.mjs, app.mjs, card dimensions, drag/drop, animations, textures, or statistics grid. See FONT_AUDIT.md for selection and verification.
