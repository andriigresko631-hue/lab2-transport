# Лабораторна 5 — розгортання на Render

1. Скопіюй файли оновлення в корінь наявного lab2, зберігаючи структуру папок. Перевір git status. Не коміть .env, .env.local та server/.env.
2. У гілці свого репозиторію виконай git add -- render.yaml server/index.js server/monitoring.js .gitignore Lab_5_README.md, зроби коміт і git push. На GitHub також мають бути обидва package-lock.json та SQL-файли server/schema.sql і server/feedback.sql.
3. У Render Dashboard вибери New → Blueprint, підключи GitHub, вибери репозиторій і гілку. Перевір, що Web Service та Postgres позначені як Free. Натисни Deploy Blueprint. DATABASE_URL Render підставляє з внутрішньої адреси бази.
4. Відкрий URL сервісу від Render. Перевір каталог і форму «Зворотний зв’язок». Таблиці створюються автоматично під час першого запуску, а маршрути з локального PostgreSQL не копіюються. schema.sql додає демонстраційний каталог. У хмарі POST /api/routes закритий, форма звернень працює.
5. Відкрий /api/health (status: ok, database: up), виконай кілька запитів до /api/routes, потім відкрий /api/metrics. Збережи скриншоти адреси сайту, успішного деплою в Events або Logs, імен ENV без значень і показників. У Render Metrics також переглянь доступні графіки.
6. За потреби Firebase Authentication додай у Render змінні VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID і VITE_FIREBASE_APP_ID з вебконфігурації, виконай нову збірку та додай домен onrender.com до Firebase Authorized domains. Для каталогу PostgreSQL та форми Firebase не потрібен.

Метрики накопичуються з моменту запуску процесу і скидаються під час перезапуску. Для локальної розробки сервер запускається як раніше, через npm.cmd start у server, а React через Vite.

