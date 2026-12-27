=== ДЕПЛОЙ И SEO/GEO ЗАПУСК SIBIRUM.RU (SkyMonitor v1.1.0) ===

1. РАСПАКОВКА И ПУШ НА GITHUB PAGES (2 минуты)
   Скопируйте содержимое архива в корень локального репозитория sibirum-site
   (папки skymonitor/, blog/, assets/ и файлы robots.txt, sitemap.xml, llms.txt).
   Затем в PowerShell / терминале выполните:
     git add skymonitor blog assets robots.txt sitemap.xml llms.txt
     git commit -m "Add SkyMonitor v1.1.0 SEO landing, 3 Mazda guides, llms.txt and NY 2027 theme"
     git push

2. ПРОВЕРКА В БРАУЗЕРЕ (через 2 минуты после push)
   - https://sibirum.ru/skymonitor/
   - https://sibirum.ru/blog/
   - https://sibirum.ru/blog/temperatura-akpp-mazda-android-auto/
   - https://sibirum.ru/blog/pochemu-ne-rabotaet-istop-mazda-zimoj/
   - https://sibirum.ru/blog/vybor-elm327-i-tpms-mazda-skyactiv/
   - https://sibirum.ru/sitemap.xml
   - https://sibirum.ru/robots.txt
   - https://sibirum.ru/llms.txt

3. ПОДНЯТЬ ЦЕНУ В RUSTORE КОНСОЛИ
   Монетизация -> Товары -> skymonitor_pro_lifetime -> Цена: 449 ₽ -> Сохранить.

4. ПРИНУДИТЕЛЬНАЯ ИНДЕКСАЦИЯ
   - Яндекс Вебмастер (webmaster.yandex.ru): подтвердите sibirum.ru (удобнее через TXT-запись в Reg.ru),
     добавьте https://sibirum.ru/sitemap.xml в «Индексирование -> Файлы Sitemap»,
     отправьте все 6 новых URL в «Индексирование -> Переобход страниц».
   - Google Search Console (search.google.com/search-console): выберите «Доменный ресурс» sibirum.ru
     (подтверждение TXT в Reg.ru), добавьте sitemap.xml и нажмите «Запросить индексирование» для всех 6 URL.

5. КАК УБРАТЬ НОВОГОДНЮЮ ТЕМАТИКУ ПОСЛЕ 10 ЯНВАРЯ 2027
   - Автоматически: с 00:00 МСК 11 января скрипт assets/js/holiday.js сам отключит снег,
     скроет праздничную ленту и переключит обложку с skymonitor-hero-ny.jpg на skymonitor-hero.jpg.
   - Для полной чистоты HTML/OpenGraph (1 минута): в 5 HTML-файлах уберите class="ny-mode" у <body>,
     удалите блок <div class="ny-ribbon">...</div> и замените og-skymonitor-ny.jpg -> og-skymonitor.jpg.
