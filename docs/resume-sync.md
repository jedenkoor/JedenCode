# Синхронизация сайта с резюме

Runbook для обновления портфолио `jedenkoor.com`, когда меняются PDF-резюме в
`C:\Projects\Job-Search\resume`.

## Когда использовать

- Пользователь обновил резюме и просит «добавить на сайт / обновить информацию».
- Изменились PDF в `C:\Projects\Job-Search\resume\out`.
- Нужно проверить, совпадает ли контент сайта с резюме.

## Источники

| Что | Путь |
| --- | --- |
| RU PDF | `C:\Projects\Job-Search\resume\out\daniil-kuzmin-frontend-developer-ru.pdf` |
| EN PDF | `C:\Projects\Job-Search\resume\out\daniil-kuzmin-frontend-developer-en.pdf` |
| RU HTML (текст до PDF) | `C:\Projects\Job-Search\resume\.tmp\cv-ru.html` |
| EN HTML (текст до PDF) | `C:\Projects\Job-Search\resume\.tmp\cv-en.html` |
| Проект сайта | `C:\Projects\Frontend\JedenCode` |

Если `.tmp` устарел или отсутствует, пересобрать резюме:

```powershell
cd C:\Projects\Job-Search\resume
npm run build
npm run check
```

## Где контент на сайте

Контент профиля хранится в MySQL, а не в i18n-файлах. В одной строке лежат оба языка
(`*_en` / `*_ru`), API отдаёт нужный по `?locale=`.

| Раздел резюме | Таблицы |
| --- | --- |
| Имя, титул, локация, summary | `profile` (одна строка, `id = 1`) |
| Контакты | `contacts` |
| Опыт: компания, роль, период, описание | `experience` |
| Достижения и ссылки | `experience_achievements`, `experience_links` |
| Навыки | `skill_groups` + `skills` |
| Образование | `education` |
| Языки | `languages` |

Маршруты: EN — `/`, RU — `/ru` (`prefix_except_default`, default = `en`).

PDF-файлы в `public/cv/` всегда называются одинаково:

- `daniil-kuzmin-frontend-developer-ru.pdf`
- `daniil-kuzmin-frontend-developer-en.pdf`
- `daniil-kuzmin-frontend-developer.pdf` — копия EN для старых внешних ссылок

## Пайплайн

### 0. Подготовка

1. Прочитать оба PDF (или `.tmp/cv-*.html`) целиком.
2. Сверить с базой — сниппет ниже.
3. Зафиксировать список отличий: какие поля меняются, какие остаются.
4. Показать пользователю план и дождаться подтверждения (общее правило проекта).

### 1. Обновить PDF в проекте

```powershell
$src = 'C:\Projects\Job-Search\resume\out'
$dst = 'C:\Projects\Frontend\JedenCode\public\cv'

Copy-Item "$src\daniil-kuzmin-frontend-developer-ru.pdf" "$dst\daniil-kuzmin-frontend-developer-ru.pdf" -Force
Copy-Item "$src\daniil-kuzmin-frontend-developer-en.pdf" "$dst\daniil-kuzmin-frontend-developer-en.pdf" -Force
Copy-Item "$src\daniil-kuzmin-frontend-developer-en.pdf" "$dst\daniil-kuzmin-frontend-developer.pdf" -Force
```

Проверить, что размеры и SHA-256 совпадают с исходниками.

### 2. Обновить seed

`db/seed/002_profile.sql` — источник для чистой установки. Внести те же правки, что и в
миграцию. Обе локали сразу.

**Важно:** seed полностью заменяет профиль (`DELETE` + `INSERT`). Никогда не применять
его к прод-базе — только к пустой.

### 3. Создать миграцию

Новый файл `db/migrations/NNN_sync_resume_<тема>.sql`:

- `START TRANSACTION` / `COMMIT`;
- идемпотентность: повторный запуск не меняет результат;
- без хардкода ID — искать по компании, названию группы или старому тексту;
- для правки формулировки — `UPDATE ... WHERE text_en LIKE '<старый текст>%'`;
- для структурных изменений — `DELETE` + `INSERT` и бэкап затронутых строк в `db/backup/`.

Пример правки текста (миграция `003`):

```sql
START TRANSACTION;

UPDATE experience_achievements
SET text_en = '...',
    text_ru = '...'
WHERE text_en LIKE 'Built the Media section from scratch for a betting storefront%';

COMMIT;
```

### 4. Применить и проверить базу

```powershell
cd C:\Projects\Frontend\JedenCode
node scripts/apply-sql.mjs db/migrations/NNN_sync_resume_<тема>.sql
```

Проверить SELECT-ом: нужные строки, оба языка, количество достижений.

### 5. Деплой

Только по явному разрешению пользователя.

```powershell
cd C:\Projects\Frontend\JedenCode
npm run deploy
```

Внутри: `nuxt typecheck`, `nuxt build`, загрузка `.output` по SSH, `touch tmp/restart.txt`.

Помнить: пуш в `main` запускает CI-деплой автоматически. Если деплой не разрешён — не пушить.

### 6. Проверить прод

- PDF отдают `200` с новыми размерами.
- API: `https://jedenkoor.com/api/profile?locale=ru` и `?locale=en`.
- Страницы `/` и `/ru`: новый текст виден, кнопка CV ведёт на правильный PDF.
- Нет ошибок консоли и ответов 5xx.

Минимальная проверка API:

```powershell
$ru = curl.exe -s 'https://jedenkoor.com/api/profile?locale=ru' | ConvertFrom-Json
$en = curl.exe -s 'https://jedenkoor.com/api/profile?locale=en' | ConvertFrom-Json
$ru.summary
$en.summary
```

Проверка через Playwright (временный файл в корне проекта, потом удалить):

```js
import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage()
const errors = []
page.on('console', m => m.type() === 'error' && errors.push(m.text()))
page.on('response', r => r.status() >= 500 && errors.push(`${r.status()} ${r.url()}`))

await page.goto('https://jedenkoor.com/ru', { waitUntil: 'networkidle' })
console.log('summary:', await page.locator('text=Я senior-фронтенд-разработчик').count())
console.log('cv:', await page.locator('a[download]').first().getAttribute('href'))
console.log('errors:', errors)

await browser.close()
```

### 7. Коммит и пуш

Только по отдельной просьбе пользователя. Если он просит «сделай коммит и пуш от моего имени»:

- коммит и пуш выполняются с его git identity из `git config user.name` / `user.email`;
  не подменять автора и не добавлять `Co-authored-by`;
- в коммит попадают только файлы текущей задачи; несвязанные файлы не стейджить;
- один коммит на задачу, сообщение с префиксом `[main]`;
- пуш в `main` запускает CI-деплой (`.github/workflows/deploy.yml`), то есть пуш = разрешение
  на деплой;
- после пуша проверить `git status`, `git log origin/main..HEAD` и запуск CI.

## Сверка резюме с базой

Сниппет сравнивает summary, достижения, степень и языки. Запускать из корня проекта.

```powershell
cd C:\Projects\Frontend\JedenCode
@'
const fs = require('fs')
const { createConnection } = require('mysql2/promise')
process.loadEnvFile('.env')

const strip = html => html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim()
    .toLowerCase()

const texts = {
    ru: strip(fs.readFileSync('C:/Projects/Job-Search/resume/.tmp/cv-ru.html', 'utf8')),
    en: strip(fs.readFileSync('C:/Projects/Job-Search/resume/.tmp/cv-en.html', 'utf8'))
}

;(async () => {
    const c = await createConnection({
        host: process.env.NUXT_DB_HOST,
        port: Number(process.env.NUXT_DB_PORT ?? 3306),
        user: process.env.NUXT_DB_USER,
        password: process.env.NUXT_DB_PASSWORD,
        database: process.env.NUXT_DB_NAME
    })

    const [[profile]] = await c.query('SELECT summary_en, summary_ru FROM profile WHERE id = 1')
    const [achievements] = await c.query(
        "SELECT a.text_en, a.text_ru FROM experience_achievements a JOIN experience e ON e.id = a.experience_id WHERE e.company = 'Elisoft' ORDER BY a.sort_order"
    )
    const [[education]] = await c.query('SELECT degree_en, degree_ru FROM education LIMIT 1')

    const checks = [
        ['summary', profile.summary_en, profile.summary_ru],
        ...achievements.map((row, index) => [`elisoft-${index}`, row.text_en, row.text_ru]),
        ['degree', education.degree_en, education.degree_ru]
    ]

    let failed = 0
    for (const [name, en, ru] of checks) {
        if (!texts.en.includes(strip(en))) { console.log(`MISSING EN ${name}`); failed++ }
        if (!texts.ru.includes(strip(ru))) { console.log(`MISSING RU ${name}`); failed++ }
    }

    console.log(failed ? `mismatches: ${failed}` : 'resume matches database')
    await c.end()
    process.exit(failed ? 1 : 0)
})()
'@ | Set-Content -Encoding UTF8 tmp-diff.cjs
node tmp-diff.cjs
Remove-Item tmp-diff.cjs
```

## Откат

- Текстовая правка: применить обратный `UPDATE` или бэкап из `db/backup/`.
- Структурная правка: `node scripts/apply-sql.mjs db/backup/<файл>.sql`.
- PDF: восстановить из git (`git checkout -- public/cv`), если старая версия закоммичена.
- Деплой: повторить `npm run deploy` после отката данных и файлов.

## Ловушки

- EN на `/`, RU на `/ru` — проверять оба адреса.
- Прод-ID не совпадают с seed (`113–116` против `1–4`) — не хардкодить.
- Seed деструктивный — только для чистой базы.
- Имена PDF фиксированы — не переименовывать.
- `.tmp/cv-*.html` может быть устаревшим — пересобрать резюме.
- Пароль БД не печатать в чат и логи.
- Цифры и метрики не выдумывать.
- Деплой и коммит — только по явному указанию.

## Чек-лист

- [ ] PDF скопированы (ru, en, legacy-копия en), хеши совпадают.
- [ ] Seed обновлён в обеих локалях.
- [ ] Миграция идемпотентна, без хардкода ID.
- [ ] Миграция применена, SELECT подтверждает данные.
- [ ] Деплой выполнен с разрешения.
- [ ] API и обе страницы показывают новый текст.
- [ ] PDF на проде отдают 200 и новые размеры.
- [ ] Нет ошибок консоли и 5xx.
- [ ] Коммит/пуш выполнены только по просьбе, от имени пользователя.
