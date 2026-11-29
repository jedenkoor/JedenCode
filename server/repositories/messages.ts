import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import type { ContactChannel } from '@/shared/constants'
import { getDbPool } from '../utils/db'

/** Длины колонок `messages`, которые нужно соблюсти при вставке */
const IP_MAX_LENGTH = 45
const USER_AGENT_MAX_LENGTH = 255

const INSERT_MESSAGE_SQL = `
    INSERT INTO messages (name, contact, contact_kind, message, ip, user_agent)
    VALUES (?, ?, ?, ?, ?, ?)
`

const COUNT_RECENT_MESSAGES_SQL = `
    SELECT COUNT(*) AS total
    FROM messages
    WHERE ip = ? AND created_at > (NOW() - INTERVAL ? MINUTE)
`

const truncate = (value: string | null, maxLength: number): string | null =>
    value !== null && value.length > maxLength ? value.slice(0, maxLength) : value

export type NewMessage = {
    name: string
    contact: string
    contactKind: ContactChannel
    message: string
    /** IP пользователя; null, если заголовок недоступен */
    ip: string | null
    userAgent: string | null
}

/** Сохраняет сообщение формы и возвращает его id. */
export const createMessage = async (input: NewMessage): Promise<number> => {
    const [result] = await getDbPool().execute<ResultSetHeader>(INSERT_MESSAGE_SQL, [
        input.name,
        input.contact,
        input.contactKind,
        input.message,
        truncate(input.ip, IP_MAX_LENGTH),
        truncate(input.userAgent, USER_AGENT_MAX_LENGTH)
    ])

    return result.insertId
}

/**
 * Сколько сообщений пришло с этого IP за последние `windowMinutes` минут.
 * Без IP считать нечего: возвращаем 0, чтобы не блокировать запросы.
 */
export const countRecentMessages = async (ip: string | null, windowMinutes: number): Promise<number> => {
    if (!ip) return 0

    const [rows] = await getDbPool().execute<RowDataPacket[]>(COUNT_RECENT_MESSAGES_SQL, [ip, windowMinutes])

    return Number(rows[0]?.total ?? 0)
}
