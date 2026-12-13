-- Синхронизация формулировки пункта Elisoft «Медиа» с резюме от 13.12.2026.
-- Меняется только текст второго достижения: убрано упоминание букмекерской витрины.
-- Идемпотентно: если текст уже новый, обновление ничего не меняет.

START TRANSACTION;

UPDATE experience_achievements
SET text_en = 'Built the Media section from scratch (Vue 3, TypeScript, FSD): aligned the API contract with the backend, wrote ADRs for key decisions and designed the architecture for reuse in SSR.',
    text_ru = 'Разработал с нуля раздел Медиа (Vue 3, TypeScript, FSD): согласовал API-контракт с бэкендом, написал ADR по ключевым решениям и заложил архитектуру под переиспользование в SSR.'
WHERE text_en LIKE 'Built the Media section from scratch for a betting storefront%';

COMMIT;
