# Аудит шрифтов v0.14 (исторический отчёт)

В v0.15 по обратной связи пользователя восстановлен EB Garamond Medium из v0.13; остальные выбранные гарнитуры сохранены.

Проверены все 10 архивов пользователя. Дубликаты определены по SHA-256; 480 файлов шрифтов → 73 уникальных файла (включая статические и вариативные начертания). Проверка cmap: 66 русских букв, включая Ё/ё, и 52 латинские буквы плюс 10 цифр.

| Семейство | Уникальных файлов | Латиница + цифры | Кириллица |
|---|---:|---|---|
| EB Garamond | 12 | 12/12 | 12/12 |
| Cormorant Garamond | 12 | 12/12 | 12/12 |
| Lora | 10 | 10/10 | 10/10 |
| PT Serif | 4 | 4/4 | 4/4 |
| Libre Baskerville | 10 | 10/10 | 0/10 |
| Golos Text | 7 | 7/7 | 7/7 |
| Source Sans 3 | 18 | 18/18 | 18/18 |

## Выбор

- EB Garamond SemiBold (600): номиналы A K Q J 2–10 и обозначение туза собранной масти. Умеренно плотнее Medium, естественные пропорции J и Q, классические засечки. Активирован lining-nums. Сохранены размеры, отступы, зеркальная ориентация нижнего угла; удалены прежние неактивные scaleX/scaleY для номиналов.
- Cormorant Garamond SemiBold (600): заголовки. Выразительные тонкие засечки; для мелких номиналов слишком деликатный.
- PT Serif Regular (400): кнопки, меню, подписи; PT Serif Bold (700): статистика. В выбранном Bold ширина каждой цифры одинакова (565 единиц при UPM 1000). Сетка статистики и размеры игрового поля сохранены.
- Lora: хорошая кириллица и более массивные засечки; в карточном углу 10 визуально шире.
- Libre Baskerville: хорош для латиницы, но не содержит русского алфавита; не выбран.
- Golos Text и Source Sans 3: отлично читаемые, но без засечек, визуально современнее желаемого классического оформления.

Шрифты встроены локально. Графические значки (масти на картах) — прежние локальные SVG, не менялись. Специальные символы интерфейса (например, ☆, ♠, ↶, ✧) могут использовать системный fallback; это не сетевая зависимость.

## Перечень архивов

- Cormorant_Garamond,EB_Garamond,Golos_Text,Libre_Baskerville,Lora,etc (1).zip — 73 файлов
- Cormorant_Garamond,EB_Garamond,Golos_Text,Libre_Baskerville,Lora,etc.zip — 73 файлов
- Cormorant_Garamond,EB_Garamond,Golos_Text,Lora,PT_Serif,etc (1).zip — 63 файлов
- Cormorant_Garamond,EB_Garamond,Golos_Text,Lora,PT_Serif,etc (2).zip — 63 файлов
- Cormorant_Garamond,EB_Garamond,Golos_Text,Lora,PT_Serif,etc.zip — 63 файлов
- Cormorant_Garamond,Golos_Text,Lora,PT_Serif,Source_Sans_3.zip — 51 файлов
- Cormorant_Garamond,Lora,PT_Serif,Source_Sans_3.zip — 44 файлов
- Cormorant_Garamond,Lora,PT_Serif.zip — 26 файлов
- Lora,PT_Serif.zip — 14 файлов
- Lora.zip — 10 файлов

## Инвентаризация всех уникальных файлов

| Семейство | Начертание | Файл | Тип | SHA-256 (первые 12) | Русский | Latin |
|---|---|---|---|---|---|---|
| Cormorant Garamond | Bold | CormorantGaramond-Bold.ttf | static | 8a41a6f966a0 | Да | Да |
| Cormorant Garamond | Bold Italic | CormorantGaramond-BoldItalic.ttf | static | b4497b87acb8 | Да | Да |
| Cormorant Garamond | Italic | CormorantGaramond-Italic.ttf | static | 64af109bd585 | Да | Да |
| Cormorant Garamond | Light | CormorantGaramond-Light.ttf | static | f025294a2277 | Да | Да |
| Cormorant Garamond | Light | CormorantGaramond-VariableFont_wght.ttf | variable | f32bc6d9fffd | Да | Да |
| Cormorant Garamond | Light Italic | CormorantGaramond-Italic-VariableFont_wght.ttf | variable | 387cd7058b72 | Да | Да |
| Cormorant Garamond | Light Italic | CormorantGaramond-LightItalic.ttf | static | 5ececa3c744c | Да | Да |
| Cormorant Garamond | Medium | CormorantGaramond-Medium.ttf | static | ba0bb9115906 | Да | Да |
| Cormorant Garamond | Medium Italic | CormorantGaramond-MediumItalic.ttf | static | 9ef7d5ff50a8 | Да | Да |
| Cormorant Garamond | Regular | CormorantGaramond-Regular.ttf | static | 7b99138ffa3b | Да | Да |
| Cormorant Garamond | SemiBold | CormorantGaramond-SemiBold.ttf | static | c26e0547fc71 | Да | Да |
| Cormorant Garamond | SemiBold Italic | CormorantGaramond-SemiBoldItalic.ttf | static | a293f0edf412 | Да | Да |
| EB Garamond | Bold | EBGaramond-Bold.ttf | static | 8bb7f13020d5 | Да | Да |
| EB Garamond | Bold Italic | EBGaramond-BoldItalic.ttf | static | 0030bda44f15 | Да | Да |
| EB Garamond | ExtraBold | EBGaramond-ExtraBold.ttf | static | b55e0a60ac52 | Да | Да |
| EB Garamond | ExtraBold Italic | EBGaramond-ExtraBoldItalic.ttf | static | 30c5c8581738 | Да | Да |
| EB Garamond | Italic | EBGaramond-Italic.ttf | static | 228da33df456 | Да | Да |
| EB Garamond | Italic | EBGaramond-Italic-VariableFont_wght.ttf | variable | 45cef0ddc8aa | Да | Да |
| EB Garamond | Medium | EBGaramond-Medium.ttf | static | fa216955996d | Да | Да |
| EB Garamond | Medium Italic | EBGaramond-MediumItalic.ttf | static | 4e4cf7a8918f | Да | Да |
| EB Garamond | Regular | EBGaramond-VariableFont_wght.ttf | variable | 4bd3007d4483 | Да | Да |
| EB Garamond | Regular | EBGaramond-Regular.ttf | static | d5baed6e48bf | Да | Да |
| EB Garamond | SemiBold | EBGaramond-SemiBold.ttf | static | 32638f825bcb | Да | Да |
| EB Garamond | SemiBold Italic | EBGaramond-SemiBoldItalic.ttf | static | 40fd37770c19 | Да | Да |
| Golos Text | Black | GolosText-Black.ttf | static | 40437c759b13 | Да | Да |
| Golos Text | Bold | GolosText-Bold.ttf | static | cac7fc9fd8c5 | Да | Да |
| Golos Text | ExtraBold | GolosText-ExtraBold.ttf | static | a7ef8041308e | Да | Да |
| Golos Text | Medium | GolosText-Medium.ttf | static | 3276726bb2f4 | Да | Да |
| Golos Text | Regular | GolosText-Regular.ttf | static | 387c0cc0a324 | Да | Да |
| Golos Text | Regular | GolosText-VariableFont_wght.ttf | variable | e16aabbad7f1 | Да | Да |
| Golos Text | SemiBold | GolosText-SemiBold.ttf | static | d0beb91a1290 | Да | Да |
| Libre Baskerville | Bold | LibreBaskerville-Bold.ttf | static | 4971f68cac40 | Нет | Да |
| Libre Baskerville | Bold Italic | LibreBaskerville-BoldItalic.ttf | static | 70921378f967 | Нет | Да |
| Libre Baskerville | Italic | LibreBaskerville-Italic-VariableFont_wght.ttf | variable | 374ebd18f264 | Нет | Да |
| Libre Baskerville | Italic | LibreBaskerville-Italic.ttf | static | 78c7f012db8d | Нет | Да |
| Libre Baskerville | Medium | LibreBaskerville-Medium.ttf | static | 2802618d9b0e | Нет | Да |
| Libre Baskerville | Medium Italic | LibreBaskerville-MediumItalic.ttf | static | 12771deea55d | Нет | Да |
| Libre Baskerville | Regular | LibreBaskerville-VariableFont_wght.ttf | variable | 7ca26deea348 | Нет | Да |
| Libre Baskerville | Regular | LibreBaskerville-Regular.ttf | static | b93dfb2ec674 | Нет | Да |
| Libre Baskerville | SemiBold | LibreBaskerville-SemiBold.ttf | static | d2629066396f | Нет | Да |
| Libre Baskerville | SemiBold Italic | LibreBaskerville-SemiBoldItalic.ttf | static | 022121e397b7 | Нет | Да |
| Lora | Bold | Lora-Bold.ttf | static | 7d74015e950c | Да | Да |
| Lora | Bold Italic | Lora-BoldItalic.ttf | static | 152f87e71f5d | Да | Да |
| Lora | Italic | Lora-Italic.ttf | static | be627e595184 | Да | Да |
| Lora | Italic | Lora-Italic-VariableFont_wght.ttf | variable | fe24ffb892ef | Да | Да |
| Lora | Medium | Lora-Medium.ttf | static | fd57ed9e3945 | Да | Да |
| Lora | Medium Italic | Lora-MediumItalic.ttf | static | c3de4a2d67a3 | Да | Да |
| Lora | Regular | Lora-VariableFont_wght.ttf | variable | 53c6817f7682 | Да | Да |
| Lora | Regular | Lora-Regular.ttf | static | 7ed00e7c9cdf | Да | Да |
| Lora | SemiBold | Lora-SemiBold.ttf | static | be01a8596204 | Да | Да |
| Lora | SemiBold Italic | Lora-SemiBoldItalic.ttf | static | 23ba2f4dd561 | Да | Да |
| PT Serif | Bold | PTSerif-Bold.ttf | static | e868267095de | Да | Да |
| PT Serif | Bold Italic | PTSerif-BoldItalic.ttf | static | 8c97cd67f86c | Да | Да |
| PT Serif | Italic | PTSerif-Italic.ttf | static | b75d426f372d | Да | Да |
| PT Serif | Regular | PTSerif-Regular.ttf | static | 13d9f82f41fc | Да | Да |
| Source Sans 3 | Black | SourceSans3-Black.ttf | static | 224c05920538 | Да | Да |
| Source Sans 3 | Black Italic | SourceSans3-BlackItalic.ttf | static | d3aa007bb6dd | Да | Да |
| Source Sans 3 | Bold | SourceSans3-Bold.ttf | static | 87b3daebd990 | Да | Да |
| Source Sans 3 | Bold Italic | SourceSans3-BoldItalic.ttf | static | b66029c11e09 | Да | Да |
| Source Sans 3 | ExtraBold | SourceSans3-ExtraBold.ttf | static | 8dc85d6ba450 | Да | Да |
| Source Sans 3 | ExtraBold Italic | SourceSans3-ExtraBoldItalic.ttf | static | 3cd929097174 | Да | Да |
| Source Sans 3 | ExtraLight | SourceSans3-VariableFont_wght.ttf | variable | 800f5dca8b08 | Да | Да |
| Source Sans 3 | ExtraLight | SourceSans3-ExtraLight.ttf | static | 97a17543514b | Да | Да |
| Source Sans 3 | ExtraLight Italic | SourceSans3-Italic-VariableFont_wght.ttf | variable | 1211c2ebab00 | Да | Да |
| Source Sans 3 | ExtraLight Italic | SourceSans3-ExtraLightItalic.ttf | static | 5b2c60fb1c41 | Да | Да |
| Source Sans 3 | Italic | SourceSans3-Italic.ttf | static | f17facaa9ed2 | Да | Да |
| Source Sans 3 | Light | SourceSans3-Light.ttf | static | bace2a610fab | Да | Да |
| Source Sans 3 | Light Italic | SourceSans3-LightItalic.ttf | static | a9a4e9ff242e | Да | Да |
| Source Sans 3 | Medium | SourceSans3-Medium.ttf | static | 5a879bfa79e8 | Да | Да |
| Source Sans 3 | Medium Italic | SourceSans3-MediumItalic.ttf | static | 076a41a5bd08 | Да | Да |
| Source Sans 3 | Regular | SourceSans3-Regular.ttf | static | 7ca2b9c4677c | Да | Да |
| Source Sans 3 | SemiBold | SourceSans3-SemiBold.ttf | static | 554fa345ebef | Да | Да |
| Source Sans 3 | SemiBold Italic | SourceSans3-SemiBoldItalic.ttf | static | 4bf87ac9b29c | Да | Да |

## Проверка выпуска

- Пять тестов движка пройдены; синтаксис app.mjs и sw.js проверен.
- app.mjs, engine.mjs, тесты, манифест, все изображения карт и текстуры побайтово совпадают с v0.13.
- Все ссылки на локальные ресурсы в CSS, HTML и SW ведут к существующим файлам. Проверены метрики и cmap четырёх WOFF2 по файлам из загруженных архивов.
- Правила ширины статистического блока совпадают с v0.13. У PT Serif Bold все цифры имеют одинаковую ширину.
- Итоговая таблица образцов отрисована с использованием исходных TTF при размерах номиналов 24 и 13 px. Это не скриншот игры.
- Интерактивный прогон браузера не выполнен: в среде отсутствует исполняемый Chromium. Поэтому визуальную проверку поля, карты J и 10 на малом экране и таймера нужно провести на опубликованной игре.
