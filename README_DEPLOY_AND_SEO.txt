=== ПОЛНЫЙ ДЕПЛОЙ И SEO/GEO ЗАПУСК SIBIRUM.RU (SkyMonitor v1.1.0 + index.html) ===

1. РАСПАКОВКА И ПУШ НА GITHUB PAGES (2 минуты)
   Распакуйте содержимое архива в корень локального репозитория sibirum-site
   (с заменой index.html, robots.txt, sitemap.xml и добавлением папок skymonitor/, blog/, assets/ и llms.txt).
   Ваша оригинальная анимация звёзд-нейронов и локальные шрифты в index.html полностью сохранены!

   В PowerShell / терминале выполните:
     git add index.html skymonitor blog assets robots.txt sitemap.xml llms.txt
     git commit -m "Update homepage for SkyMonitor v1.1.0 (449 RUB), add SEO landing, 3 guides, llms.txt and interactive cursor FX"
     git push

2. ПРОВЕРКА В БРАУЗЕРЕ (через 2 минуты после push, Ctrl+F5)
   - https://sibirum.ru/ (новая навигация, блок SkyMonitor v1.1.0, 449 ₽, звёздная нейросеть)
   - https://sibirum.ru/skymonitor/ (раздувание снежинок от курсора + кнопка переключения «❄ Снег / ◎ Колесо / Выкл» в правом нижнем углу)
   - https://sibirum.ru/blog/ и 3 статьи-гайда
   - https://sibirum.ru/sitemap.xml, /robots.txt, /llms.txt

3. ПОДНЯТЬ ЦЕНУ В RUSTORE КОНСОЛИ
   Монетизация -> Товары -> skymonitor_pro_lifetime -> Цена: 449 ₽ -> Сохранить.

4. ПРИНУДИТЕЛЬНАЯ ИНДЕКСАЦИЯ
   - Яндекс Вебмастер (webmaster.yandex.ru): подтвердите sibirum.ru (TXT-запись в Reg.ru),
     добавьте https://sibirum.ru/sitemap.xml, отправьте все 7 URL в «Переобход страниц».
   - Google Search Console (search.google.com/search-console): «Доменный ресурс» sibirum.ru,
     добавьте sitemap.xml и нажмите «Запросить индексирование» для всех новых URL.

5. АВТООТКЛЮЧЕНИЕ НОВОГО ГОДА ПОСЛЕ 10 ЯНВАРЯ 2027
   С 00:00 МСК 11 января 2027 скрипт assets/js/holiday.js автоматически:
   - скроет праздничную ленту и переключит обложку на skymonitor-hero.jpg;
   - переключит анимацию курсора по умолчанию со «Снега» на «Техно-колесо Kodo».
