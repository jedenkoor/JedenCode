-- Канал связи в сообщениях формы обратной связи.
-- Идемпотентно: MySQL не поддерживает ADD COLUMN IF NOT EXISTS,
-- поэтому колонка добавляется только если её ещё нет.

SET @contact_kind_sql = (
    SELECT IF(
        COUNT(*) = 0,
        'ALTER TABLE messages ADD COLUMN contact_kind ENUM (''email'', ''telegram'', ''whatsapp'', ''phone'') NOT NULL DEFAULT ''email'' AFTER contact',
        'DO 0'
    )
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'messages'
      AND COLUMN_NAME = 'contact_kind'
);

PREPARE contact_kind_stmt FROM @contact_kind_sql;
EXECUTE contact_kind_stmt;
DEALLOCATE PREPARE contact_kind_stmt;

INSERT INTO schema_migrations (version) VALUES ('002_messages_contact_kind')
ON DUPLICATE KEY UPDATE version = version;
