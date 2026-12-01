# Лабораторна №6 — Помічник з маршрутів

Розпакуй архів у корінь наявного lab2. Заміни src/main.jsx та server/index.js. Для локальної бази виконай server/extra-routes.sql у pgAdmin в базі lab3_transport. На Render SQL виконається під час запуску сервера. Скрипт додає демонстраційні маршрути №31, 40, 7 та 8 і пропускає наявні пари номера й виду транспорту.

## OpenAI

У Render Dashboard → вебсервіс → Environment додай OPENAI_API_KEY зі свого проєкту OpenAI API. За потреби додай OPENAI_MODEL (типово gpt-4.1-mini). Ключ належить лише серверу. Для локального запуску додай його до server/.env та перезапусти Express. Vite запусти з VITE_ROUTE_SOURCE=api. Для запитів API потрібна доступна квота проєкту OpenAI. Стенд обмежує звернення до моделі до п’яти за хвилину на процес.

## Firebase Authentication на Render

1. У Firebase Console відкрий Project settings → General → Your apps → вебзастосунок → SDK setup and configuration. Візьми значення apiKey, authDomain, projectId та appId.
2. У Render → вебсервіс → Environment додай VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID. Вони мають відповідати полям у тому самому порядку. У VITE_FIREBASE_AUTH_DOMAIN вкажи authDomain з Firebase-конфігурації.
3. У Firebase → Authentication → Sign-in method увімкни потрібні методи Google і Email/Password. У Settings → Authorized domains додай lab5-city-transport.onrender.com або фактичний домен твого сервісу без протоколу та шляху.
4. Збережи змінні в Render і запусти нову збірку. Відкрий «Профіль» та перевір вхід. На Render каталог і помічник читають PostgreSQL. Firebase забезпечує автентифікацію.

## Git і перевірка

У корені lab2 перевір git remote -v, потім виконай:
git add -- src/main.jsx src/RouteAssistant.jsx server/index.js server/assistant.js server/extra-routes.sql Lab_6_README.md
git commit -m "Додано інтелектуального помічника маршрутів"
git push

На сайті відкрий «Помічник» і запитай «Які маршрути ведуть із Вокзалу до Каскаду?». Для звіту покажи форму, відповідь помічника, нові маршрути в каталозі, код виклику OpenAI та назви змінних Render без значень.
