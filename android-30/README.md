# Spider Solitaire v0.30 — Android / Tablet

На планшете общая колода и восемь ячеек собранных мастей имеют ширину и высоту обычной карты. Раскладка одинакова при обеих ориентациях. Верхний ряд сохраняет высоту после последней раздачи. Собранные масти показаны тузами. Панель управления находится над колодой. Телефон сохраняет компактную панель v0.29.

Для GitHub Pages распакуйте содержимое в android-30/ с index.html непосредственно в этой папке. Оставьте android-28/ и android-29/ без изменений.

Проверка — node --test tests/*.test.mjs. Пройдены 30 тестов, включая моделирование размеров игрового поля. Визуальную проверку в браузере планшета пока не проводили.

# v0.29 Android / Tablet preview

- Separate tablet mode for coarse-pointer screens with a short side of at least 600 CSS pixels (also compact, tablet-proportioned screens from 500 CSS pixels). Detection uses the device screen, not the browser toolbar or viewport.
- Native orientation on tablets: portrait uses an upright ten-column tableau, a readable controls row, and an aligned stock/foundation strip; landscape has a compact single row. Fullscreen does not force landscape on tablets.
- Tablet-sized touch targets (44 CSS px), larger statistics, comfortable horizontal gutters and more visible closed/open card strips. Long stacks still compress only when required. Large rank labels and illustration clearance adapt together. No new overlay or rotation prompt.
- Phone landscape-first layout, gesture thresholds, game engine, artwork, and existing save format retained. Manifest allows both native orientations so installed tablets can rotate; phones still have the landscape canvas and attempt landscape lock on fullscreen.
- Tests: 28 automated engine/presentation tests passed. Compared phone geometry directly with v0.28 across 1,770 stack and 390 face configurations; identical. Local Chromium executable was unavailable; live visual and touch acceptance on a tablet and phone are required before marking this build stable.

Deploy the contents of the ZIP (including assets) to a **new folder android-29**. Do not overwrite android-28.

# v0.28 Android preview

- Empty tableau places have stable full-size dimensions independent of the departing compressed stack. Automatic collection snapshots the outgoing cards, then immediately shows the definitive underlying board and leaves the completed-suit counters unchanged until the flight ends.
- When lifting an entire face-up tail, the newly visible closed cards take their destination geometry once at the beginning of the drag; an invalid move or cancellation restores the old geometry. Pointer tracking and target detection are unchanged.
- Central suit artwork is constrained to the space between both corner indices and scaled to suit short cards.
- Victory cards start at the completed-suit counters but have the natural tableau aspect ratio (0.66 width/height), not the horizontal counter's shape.
- The engine and the existing mobile interface remain unchanged. Real-device visual acceptance required.

# v0.27 Android preview

- Combined the mobile header, deal stock, completed suits, statistics and controls into a single compact row. A visible fullscreen toggle requests fullscreen on a user gesture and attempts orientation lock.
- The CSS landscape canvas uses the actual browser viewport, without the old minimum-height floor that could hide bottom cards below Chrome controls.
- Rank-aware column spacing: compress face-down cards first; adapt card height in dense columns; keep the full width of every column. Tight exposed rank strips adapt their typography. Very dense columns still use the in-place hold gesture, with a large on-card rank indicator.
- Court artwork is separated from rank and suit corners by cream bands. The original artwork and game engine are unchanged.
- Added PNG install icons for use as a standalone web app on supported Android browsers. Real-device verification remains required.

# v0.26 Android preview

- No rotation prompt: native landscape or a landscape canvas rotated in portrait, with matching pointer and animation coordinates.
- Hold an open column for 280 ms. The cards spread in place. Slide along the column to select a card; slide sideways to move that sequence, or release and tap the destination. Ordinary quick drags remain available.
- Touch drag prebuilds one composited stack and updates it from a single coalesced pointer stream. Light target feedback avoids repeated expensive filters. Legal and invalid drop animations start from the carried position.
- Larger bold rank and suit indices with an upright enlarged SG stock mark.
- Same engine rules, card illustrations and storage format as v0.25. Real Android device acceptance required.

# v0.25 Android preview

Touch drag: single composited layer, frame batching, landing animation. Hold a column card for 350 ms to select a sequence, then tap destination. Landscape stock artwork.

# v0.24 Android preview

Landscape-first phone layout, full-width tableau, compact header, separate status strip, difficulty in New Game. Browser fullscreen and orientation lock are best effort. Desktop layout retained.

# Паук — пасьянс (v0.22.1)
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
Движок: engine.mjs. Интерфейс: app.mjs, index.html, style.css. Графика: court-sg19.webp, icon.svg. 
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

## v0.15 — Classic Dealing

- Оптическая раскладка десяти мастевых символов: симметричные ряды с отступом от угловых номиналов; уменьшены только центральные мастевые символы десятки.
- Возвращено оригинальное EB Garamond Medium (500) из принятой пользователем v0.13; формы глифов, валет и толщина не изменены. Максимальный размер номинала 10 дополнительно ограничен шириной карты на очень узких экранах, без scaleX/scaleY.
- Нижний статус и диалоги — EB Garamond Medium; заголовки диалогов — Cormorant Garamond SemiBold. PT Serif в статистике и основных кнопках оставлен.
- Новая партия: 54 карты раздаются по рядам из колоды (до 1,43 с). Дополнительная раздача: десять карт слева направо (до 0,7 с). Карта летит рубашкой вверх и раскрывается по прибытии. Сохранённая партия загружается без анимации. При reduced-motion анимация пропускается.
- Анимация отделена от движка в фиксированном слое: на время раздачи поле блокируется, Escape/изменение размеров окна/прокрутка/потеря фокуса завершают анимацию. Повторный клик по колоде не расходует следующую раздачу до завершения текущей. Если раздача собирает масть, промежуточный вид гарантирует видимость всех десяти карт до финального отображения.
- Правила игры, код магнитного притягивания, размеры карты, интервалы выкладки и блока статистики, фоновые материалы не изменены. Время считается по прежним правилам.

Проверка: 9 автоматических тестов, проверка синтаксиса JS, целостность архива, все локальные пути. Визуальный браузерный тест не завершён: браузер не смог открыть локальный сервер, поэтому нужно проверить раздачу, десять и диалог на опубликованной странице.

## v0.16 — Refined Materials

- Desktop status text: 14 → 16 CSS px (+14.3%); approved EB Garamond Medium kept, line box stays 16.8 CSS px for single-line status. Mobile status rules are unchanged.
- Dark Wood, the previously supplied photographic Poly Haven color map, is used as a single non-repeating background. Muted warm CSS lighting avoids the worn, scratched appearance of the prior material.
- Existing photographic Fabric034 is shown as one continuous cover image, with 58% matching-color tint to reduce the underlying color variation to 42% before lighting. The original photograph, ornament, frame and shadows are retained.
- Source/License manifest updated. Local assets only. The old wood file is not duplicated in the new archive; it remains available in v0.15.
- engine.mjs, app.mjs, presentation.mjs, card/drag/animation logic, statistics, card assets, fonts, board dimensions and tablet/mobile layout rules are unchanged. Android adaptation is a separate task.

Verification: existing nine automated engine/presentation tests and JS syntax checks passed; old logic and card assets verified byte-for-byte, all references checked, archive tested. Browser visual acceptance still required; no interactive preview in this environment.

## v0.18
Правила, подсказка и отмена хода собраны в меню. Короткие сообщения исчезают автоматически. Обновлено расположение знаков на десятках всех мастей.

## v0.19 — Stepan Games
Новые двусторонние фигуры K, Q, J и монограмма SG на рубашке. Механика и формат сохранений соответствуют версии 0.18.

## v0.20 — Перелёт и победа
Собранные масти перелетают в верхний ряд. После восьмой масти карты по очереди падают вниз. Щелчок, касание, Enter, пробел или Escape открывают окно победы досрочно. Кнопка «Новая игра» в этом окне начинает партию той же сложности. Если в системе выбрано уменьшение движения, анимации пропускаются.

Поле подстраивает высоту столбцов под доступное место. Изменены десятки, тузы и оформление панели. Код правил и формат сохранений прежние. Для выставления на GitHub Pages разместите содержимое архива в корне сайта. Сборка не включает SDK Яндекс Игр.

## v0.21 — Управление и настройки
В меню можно скрыть статистику и отключить раздачу при пустых столбцах. Обе опции включены при первом запуске. Настройки хранятся отдельно от партии в браузере.

Перенос работает с исходными картами. Контур пустого столбца виден сразу при сборе масти. Изменены скорость перелёта и финальная анимация с одним отскоком. Уточнены поля фигур и оформление туза. Для GitHub Pages распакуйте в корень сайта. Сохранения v0.20 совместимы.

## v0.22 — Захват и раздача
Подготовка переноса при нажатии, прямое смещение карт и поддержка pointerrawupdate при наличии в браузере. При раздаче контуры пустых столбцов сохраняются до приземления каждой карты. Правила, настройки и сохранения v0.21 совместимы.

## v0.22.1
Исправлена маска скипетра в обеих половинах карты короля.

## v0.23 Android preview
Touch layout, larger exposed ranks, reduced drag threshold, safe-area handling. Physical Android acceptance pending.
