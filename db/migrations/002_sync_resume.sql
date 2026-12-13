-- Синхронизация профиля с обновлённым резюме от 13.12.2026.
-- Идемпотентно: повторное применение даёт тот же результат.
-- ID не зашиты: опыт ищем по компании, группу навыков — по названию.

START TRANSACTION;

SET @elisoft_id = (SELECT id FROM experience WHERE company = 'Elisoft' ORDER BY sort_order, id LIMIT 1);
SET @ai_group_id = (SELECT id FROM skill_groups WHERE title_en = 'AI tools' ORDER BY id LIMIT 1);

UPDATE profile
SET summary_en = 'I am a senior frontend developer with 7+ years of experience. I build SPA and SSR applications with Vue, Nuxt, React and TypeScript. I like clear, fast interfaces and code that is still easy to maintain a year later. I work closely with product, analysts, design and backend — from task discussion to release; I also review code and help new developers settle in.',
    summary_ru = 'Я senior-фронтенд-разработчик с опытом больше 7 лет. Делаю SPA и SSR-приложения на Vue, Nuxt, React и TypeScript. Мне нравится, когда интерфейс понятный и быстрый, а код можно спокойно поддерживать через год. Работаю в связке с продуктом, аналитиком, дизайном и бэкендом — от обсуждения задачи до релиза; провожу код-ревью и помогаю новым разработчикам освоиться.'
WHERE id = 1;

DELETE FROM experience_achievements WHERE experience_id = @elisoft_id;

INSERT INTO experience_achievements (experience_id, text_en, text_ru, sort_order)
SELECT @elisoft_id, achievements.text_en, achievements.text_ru, achievements.sort_order
FROM (
    SELECT 'Building the frontend with Vue 3, Feature-Sliced Design (FSD) architecture and Storybook UI components in an 8-person frontend team.' AS text_en, 'Разрабатываю фронтенд на Vue 3 с архитектурой Feature-Sliced Design (FSD) и UI-компонентами в Storybook в команде из 8 фронтенд-разработчиков.' AS text_ru, 0 AS sort_order
    UNION ALL SELECT 'Built the Media section from scratch for a betting storefront (Vue 3, TypeScript, FSD): aligned the API contract with the backend, wrote ADRs for key decisions and designed the architecture for reuse in SSR.', 'Разработал с нуля раздел «Медиа» для букмекерской витрины (Vue 3, TypeScript, FSD): согласовал API-контракт с бэкендом, написал ADR по ключевым решениям и заложил архитектуру под переиспользование в SSR.', 1
    UNION ALL SELECT 'Designed the SSR architecture of a news portal on Nuxt: justified the stack for SEO and defined the application structure.', 'Спроектировал SSR-архитектуру новостного портала на Nuxt: обосновал выбор стека под SEO и заложил структуру приложения.', 2
    UNION ALL SELECT 'Set up an AI-agent development workflow (Claude Code): connected Confluence via MCP for reading requirements, use it to write feature specifications and development plans, and added diff audit/review before PR.', 'Выстроил процесс разработки с ИИ-агентами (Claude Code): подключил Confluence через MCP для чтения ТЗ, составляю спецификацию по ТЗ и план разработки фичи, настроил аудит и ревью диффа перед PR.', 3
) AS achievements
WHERE @elisoft_id IS NOT NULL;

UPDATE skills
SET text_en = 'Claude Code',
    text_ru = 'Claude Code'
WHERE group_id = @ai_group_id
  AND text_en = 'Claude';

UPDATE education
SET degree_en = 'Bachelor''s degree, Computer Security',
    degree_ru = 'Бакалавр, «Компьютерная безопасность»'
WHERE degree_en = 'Bachelor — Computer Security';

COMMIT;
