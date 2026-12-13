-- Профиль, опыт, образование, языки и навыки для чистой установки базы.
-- Источник: прежние статические данные профиля (en/ru).
-- Повторный запуск полностью заменяет содержимое профиля: старые записи
-- удаляются и вставляются заново, ручные правки в базе при этом теряются.

START TRANSACTION;

DELETE FROM contacts;
DELETE FROM profile;

INSERT INTO profile (id, full_name, title_en, title_ru, headline_en, headline_ru, summary_en, summary_ru, location_en, location_ru, experience_years, cv_url_en, cv_url_ru) VALUES (1, 'Daniil Kuzmin', 'Senior Frontend Developer (Vue / Nuxt)', 'Senior Frontend-разработчик (Vue / Nuxt)', 'Vue/Nuxt and React, SSR and web performance', 'Vue/Nuxt и React, SSR и веб-производительность', 'I am a senior frontend developer with 7+ years of experience. I build SPA and SSR applications with Vue, Nuxt, React and TypeScript. I like clear, fast interfaces and code that is still easy to maintain a year later. I work closely with product, analysts, design and backend — from task discussion to release; I also review code and help new developers settle in.', 'Я senior-фронтенд-разработчик с опытом больше 7 лет. Делаю SPA и SSR-приложения на Vue, Nuxt, React и TypeScript. Мне нравится, когда интерфейс понятный и быстрый, а код можно спокойно поддерживать через год. Работаю в связке с продуктом, аналитиком, дизайном и бэкендом — от обсуждения задачи до релиза; провожу код-ревью и помогаю новым разработчикам освоиться.', 'Saint Petersburg, Russia · Remote (UTC+3)', 'Санкт-Петербург, Россия · удалённо (UTC+3)', 7, '/cv/daniil-kuzmin-frontend-developer-en.pdf', '/cv/daniil-kuzmin-frontend-developer-ru.pdf');

INSERT INTO contacts (kind, label, href, is_external, sort_order) VALUES
('email', 'kuzmin.daniil.alexandrovich@gmail.com', 'mailto:kuzmin.daniil.alexandrovich@gmail.com', 0, 0),
('phone', '+7 904 554-96-05', 'tel:+79045549605', 0, 1),
('telegram', 'Telegram', 'https://t.me/Jedenkoor', 1, 2),
('github', 'GitHub', 'https://github.com/jedenkoor', 1, 3),
('linkedin', 'LinkedIn', 'https://www.linkedin.com/in/daniil-kuzmin-7476b1231', 1, 4);

DELETE FROM experience;
INSERT INTO experience (id, company, descriptor_en, descriptor_ru, role, period_en, period_ru, sort_order, is_published) VALUES
(1, 'Elisoft', 'Full-cycle software development', 'Разработка ПО полного цикла', 'Frontend Developer (Senior)', '08/2026 — present', '08/2026 — настоящее время', 0, 1),
(2, 'Leadgid', 'International CPA platform, affiliate/performance marketing', 'Международная CPA-платформа, affiliate/performance marketing', 'Frontend Developer (Middle → Senior)', '09/2021 — 05/2026', '09/2021 — 05/2026', 1, 1),
(3, 'Growth Point', 'Startup web studio', 'Стартап, веб-студия', 'Frontend Developer (Middle)', '02/2021 — 08/2021', '02/2021 — 08/2021', 2, 1),
(4, 'RA-Studio', 'Digital agency', 'Digital-агентство', 'Frontend Developer (Junior)', '05/2018 — 01/2021', '05/2018 — 01/2021', 3, 1);

INSERT INTO experience_links (experience_id, label, href, sort_order) VALUES
(2, 'cpa.leadgid.ru', 'https://cpa.leadgid.ru/', 0),
(2, 'money.leadgid.ru', 'https://money.leadgid.ru/', 1),
(3, 'levitacia.co', 'https://levitacia.co/', 0),
(3, 'tmvo.ru', 'https://tmvo.ru/', 1),
(4, 'clevergrad.ru', 'https://clevergrad.ru/', 0),
(4, 'finnkoti.ru', 'https://finnkoti.ru/', 1);

INSERT INTO experience_achievements (experience_id, text_en, text_ru, sort_order) VALUES
(1, 'Building the frontend with Vue 3, Feature-Sliced Design (FSD) architecture and Storybook UI components in an 8-person frontend team.', 'Разрабатываю фронтенд на Vue 3 с архитектурой Feature-Sliced Design (FSD) и UI-компонентами в Storybook в команде из 8 фронтенд-разработчиков.', 0),
(1, 'Built the Media section from scratch (Vue 3, TypeScript, FSD): aligned the API contract with the backend, wrote ADRs for key decisions and designed the architecture for reuse in SSR.', 'Разработал с нуля раздел Медиа (Vue 3, TypeScript, FSD): согласовал API-контракт с бэкендом, написал ADR по ключевым решениям и заложил архитектуру под переиспользование в SSR.', 1),
(1, 'Designed the SSR architecture of a news portal on Nuxt: justified the stack for SEO and defined the application structure.', 'Спроектировал SSR-архитектуру новостного портала на Nuxt: обосновал выбор стека под SEO и заложил структуру приложения.', 2),
(1, 'Set up an AI-agent development workflow (Claude Code): connected Confluence via MCP for reading requirements, use it to write feature specifications and development plans, and added diff audit/review before PR.', 'Выстроил процесс разработки с ИИ-агентами (Claude Code): подключил Confluence через MCP для чтения ТЗ, составляю спецификацию по ТЗ и план разработки фичи, настроил аудит и ревью диффа перед PR.', 3),
(2, 'Built an SSR application with Nuxt 3 + TypeScript, hybrid rendering and SEO (dynamic sitemap, OpenGraph, Schema.org): organic traffic grew by about 50%.', 'Разработал SSR-приложение на Nuxt 3 + TypeScript с гибридным рендерингом и SEO (динамические sitemap, OpenGraph, Schema.org): органический трафик вырос примерно на 50%.', 0),
(2, 'Migrated a large application from Nuxt 2 to Nuxt 3: Composition API, Pinia, Vite; PageSpeed 30 → 73 on mobile and 99 on desktop, improved Core Web Vitals and reduced bundle size.', 'Мигрировал крупное приложение с Nuxt 2 на Nuxt 3: Composition API, Pinia, Vite; PageSpeed 30 → 73 на мобильных и 99 на десктопе, улучшил Core Web Vitals и уменьшил бандл.', 1),
(2, 'Built an internal SPA/CRM with React + TypeScript: TanStack Query, React Hook Form, Zod, Zustand; authentication, role-based access and ECharts dashboards.', 'Создал внутреннюю SPA/CRM на React + TypeScript: TanStack Query, React Hook Form, Zod, Zustand; авторизация, ролевая модель, дашборды на ECharts.', 2),
(2, 'Built money.leadgid.ru from scratch: modular monorepo, caching, admin panel with authentication and roles.', 'Разработал money.leadgid.ru с нуля: модульный монорепозиторий, кеширование, админка с авторизацией и ролями.', 3),
(2, 'Mentored a junior developer: onboarding, best practices and detailed code reviews.', 'Наставлял джуна: онбординг, best practices, ревью с подробной обратной связью.', 4),
(2, 'Built an interactive landing page with Three.js: scene, lighting, materials and scroll-driven animation.', 'Сделал интерактивный лендинг с Three.js: сцена, освещение, материалы, анимация по скроллу.', 5),
(3, 'Developed and maintained 5+ SPA and SSR applications with Vue 2 and Nuxt 2 for commercial projects.', 'Разрабатывал и поддерживал 5+ SPA и SSR-приложений на Vue 2 и Nuxt 2 для коммерческих проектов.', 0),
(3, 'Delivered 20+ user scenarios: forms, catalogs, dashboards and dynamic interfaces on top of REST APIs.', 'Реализовал 20+ пользовательских сценариев: формы, каталоги, дашборды и динамические интерфейсы поверх REST API.', 1),
(3, 'Streamlined frontend architecture: component structure, reusable modules and shared UI solutions.', 'Упорядочил фронтенд-архитектуру: структура компонентов, переиспользуемые модули и общие UI-решения.', 2),
(3, 'Set up and maintained tooling: Webpack, ESLint, Prettier, Git workflows.', 'Настраивал и поддерживал тулинг: Webpack, ESLint, Prettier, Git-процессы.', 3),
(4, 'Developed and maintained 20+ commercial websites and web applications: corporate sites, online stores, client services.', 'Разрабатывал и поддерживал 20+ коммерческих сайтов и веб-приложений: корпоративные сайты, интернет-магазины, клиентские сервисы.', 0),
(4, 'Built 30+ responsive pages and UI components for modern browsers and mobile devices.', 'Сделал 30+ адаптивных страниц и UI-компонентов для современных браузеров и мобильных устройств.', 1),
(4, 'Integrated the frontend with Bitrix and ModX: templates, components and dynamic blocks.', 'Интегрировал фронтенд с Bitrix и ModX: шаблоны, компоненты и динамические блоки.', 2),
(4, 'Worked with JavaScript, jQuery, HTML5, CSS3 and SCSS with cross-browser support.', 'Работал на JavaScript, jQuery, HTML5, CSS3 и SCSS с кроссбраузерной поддержкой.', 3);

DELETE FROM education;
INSERT INTO education (degree_en, degree_ru, institution_en, institution_ru, period_en, period_ru, sort_order) VALUES
('Bachelor''s degree, Computer Security', 'Бакалавр, «Компьютерная безопасность»', 'Saint Petersburg Electrotechnical University «LETI»', 'СПбГЭТУ «ЛЭТИ»', '2014 — 2020', '2014 — 2020', 0);

DELETE FROM languages;
INSERT INTO languages (language_en, language_ru, level_en, level_ru, sort_order) VALUES
('Russian', 'Русский', 'native', 'родной', 0),
('English', 'Английский', 'B2 written / B1 spoken', 'B2 письменный / B1 разговорный', 1);

DELETE FROM skills;
DELETE FROM skill_groups;
INSERT INTO skill_groups (id, title_en, title_ru, sort_order) VALUES
(1, 'Frontend', 'Frontend', 0),
(2, 'State and data', 'Состояние и данные', 1),
(3, 'Architecture and UI', 'Архитектура и UI', 2),
(4, 'Performance and quality', 'Производительность и качество', 3),
(5, 'Tools', 'Инструменты', 4),
(6, 'Process', 'Процессы', 5),
(7, 'AI tools', 'AI-инструменты', 6),
(8, 'Also', 'Дополнительно', 7);

INSERT INTO skills (group_id, text_en, text_ru, sort_order) VALUES
(1, 'Vue 2', 'Vue 2', 0),
(1, 'Vue 3', 'Vue 3', 1),
(1, 'Nuxt 2', 'Nuxt 2', 2),
(1, 'Nuxt 3', 'Nuxt 3', 3),
(1, 'React', 'React', 4),
(1, 'TypeScript', 'TypeScript', 5),
(1, 'JavaScript (ES6+)', 'JavaScript (ES6+)', 6),
(1, 'HTML5', 'HTML5', 7),
(1, 'CSS3', 'CSS3', 8),
(1, 'SCSS', 'SCSS', 9),
(2, 'Pinia', 'Pinia', 0),
(2, 'Vuex', 'Vuex', 1),
(2, 'Zustand', 'Zustand', 2),
(2, 'TanStack Query', 'TanStack Query', 3),
(2, 'React Hook Form', 'React Hook Form', 4),
(2, 'Zod', 'Zod', 5),
(2, 'REST API', 'REST API', 6),
(3, 'Feature-Sliced Design', 'Feature-Sliced Design', 0),
(3, 'Storybook', 'Storybook', 1),
(3, 'responsive layout', 'адаптивная вёрстка', 2),
(3, 'reusable UI components', 'переиспользуемые UI-компоненты', 3),
(4, 'SSR', 'SSR', 0),
(4, 'SEO', 'SEO', 1),
(4, 'Core Web Vitals', 'Core Web Vitals', 2),
(4, 'bundle optimization', 'оптимизация бандла', 3),
(4, 'ESLint', 'ESLint', 4),
(4, 'Prettier', 'Prettier', 5),
(4, 'code review', 'код-ревью', 6),
(5, 'Vite', 'Vite', 0),
(5, 'Webpack', 'Webpack', 1),
(5, 'Gulp (basic)', 'Gulp (basic)', 2),
(5, 'Git', 'Git', 3),
(5, 'Docker (basic)', 'Docker (basic)', 4),
(5, 'Linux (basic)', 'Linux (basic)', 5),
(5, 'CI/CD (basic)', 'CI/CD (basic)', 6),
(5, 'Jira', 'Jira', 7),
(5, 'Confluence', 'Confluence', 8),
(5, 'Figma', 'Figma', 9),
(5, 'Swagger/OpenAPI', 'Swagger/OpenAPI', 10),
(6, 'Agile/Scrum', 'Agile/Scrum', 0),
(6, 'code review', 'код-ревью', 1),
(6, 'mentoring', 'менторство', 2),
(7, 'Cursor', 'Cursor', 0),
(7, 'Claude Code', 'Claude Code', 1),
(7, 'GitHub Copilot', 'GitHub Copilot', 2),
(8, 'Three.js', 'Three.js', 0),
(8, 'ECharts', 'ECharts', 1),
(8, 'Next.js (basic)', 'Next.js (basic)', 2),
(8, 'Jest (basic)', 'Jest (basic)', 3),
(8, 'Accessibility (basic)', 'Accessibility (basic)', 4),
(8, 'Bitrix/ModX (legacy)', 'Bitrix/ModX (legacy)', 5);

COMMIT;
