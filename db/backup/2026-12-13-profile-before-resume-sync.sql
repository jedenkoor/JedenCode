-- Бэкап профиля до синхронизации с резюме 13.12.2026.
-- Возвращает summary, достижения Elisoft, навык и степень в исходное состояние.

START TRANSACTION;

UPDATE profile SET summary_en = 'Frontend developer with 7+ years of experience. I build SPA and SSR applications with Vue, Nuxt, React and TypeScript. I like clear, fast interfaces and code that is still easy to maintain a year later. I work closely with product, analysts, design and backend — from task discussion to release; I also review code and help new developers settle in. I want to move into a Product Engineer role — owning the product, its data and outcomes, while keeping a strong frontend background.', summary_ru = 'Фронтенд-разработчик с опытом больше 7 лет. Делаю SPA и SSR-приложения на Vue, Nuxt, React и TypeScript. Мне нравится, когда интерфейс понятный и быстрый, а код можно спокойно поддерживать через год. Работаю в связке с продуктом, аналитиком, дизайном и бэкендом — от обсуждения задачи до релиза; провожу код-ревью и помогаю новым разработчикам освоиться. Хочу перейти в Product Engineer — отвечать за продукт, данные и результат, сохранив сильную фронтенд-базу.' WHERE id = 1;

DELETE FROM experience_achievements WHERE experience_id = 113;
INSERT INTO experience_achievements (experience_id, text_en, text_ru, sort_order) VALUES (113, 'Building the frontend with Vue 3, Feature-Sliced Design (FSD) architecture and Storybook UI components in an 8-person frontend team.', 'Разрабатываю фронтенд на Vue 3 с архитектурой Feature-Sliced Design (FSD) и UI-компонентами в Storybook в команде из 8 фронтенд-разработчиков.', 0);

UPDATE skills SET text_en = 'Claude', text_ru = 'Claude' WHERE id = 1472;

UPDATE education SET degree_en = 'Bachelor — Computer Security', degree_ru = 'Бакалавр — Компьютерная безопасность' WHERE id = 29;

COMMIT;
