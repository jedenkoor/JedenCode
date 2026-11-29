-- Таблица `messages` больше не используется: форма обратной связи удалена.
-- Для чистой установки её уже нет в `001_init.sql`, эта миграция убирает её
-- из баз, созданных раньше.

DROP TABLE IF EXISTS messages;

INSERT INTO schema_migrations (version) VALUES ('002_drop_messages')
ON DUPLICATE KEY UPDATE version = version;
