# Лабораторна робота №2 — Громадський транспорт міста

## Локальний запуск

У PowerShell у папці з package.json (Node.js 22.12+ або 24):

```powershell
npm.cmd install
npm.cmd run dev
```

Відкрий адресу Vite з термінала. Без налаштувань Firebase каталог показує вигадані демонстраційні маршрути. Обране зберігається у стані React протягом сеансу сторінки.

## Cloud Firestore

1. У Firebase Console створи проєкт і зареєструй Web App.
2. Створи Cloud Firestore у Production mode. На вкладці Rules встав вміст firestore.rules і натисни Publish.
3. Створи колекцію routes. Додай п’ять документів з Auto-ID за прикладом routes.json. Поля number, type, from, to мають тип string, interval — number, accessible — boolean. JSON є зразком даних для ручного введення.
4. Скопіюй файл .env.example як .env.local (Copy-Item .env.example .env.local). Заповни значення apiKey, authDomain, projectId і appId з вебконфігурації Firebase та перезапусти Vite. Заголовок покаже джерело «Cloud Firestore».
5. Зміни interval маршруту в консолі. Картка має оновитися без перезавантаження.

## Google-вхід

Firebase Console → Authentication → Sign-in method → Google → Enable → Save. У Settings → Authorized domains додай localhost і відкривай локальний сайт через localhost. На вкладці «Профіль» перевір вхід і вихід.

## Перевірка і Git

```powershell
npm.cmd run build
git init -b main
git add .
git status
git commit -m "Створено каталог громадського транспорту"
```

Для GitHub створи порожній репозиторій lab2-transport і підстав свій логін:

```powershell
git remote add origin https://github.com/USERNAME/lab2-transport.git
git push -u origin main
```

## Матеріали для звіту

Зроби скриншоти каталогу, результату фільтрації, другої сторінки каталогу, вкладки «Обране», колекції routes у Firestore та профілю після Google-входу. Окремо покажи оновлення інтервалу після редагування документа у Firestore. Підписуй рисунки за порядком у звіті.

