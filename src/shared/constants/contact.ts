/**
 * Ограничения формы обратной связи: общие для клиента и сервера.
 * Длины считаются в символах строки после `trim`.
 */
export const CONTACT_LIMITS = {
    name: { min: 2, max: 100 },
    contact: { min: 5, max: 200 },
    message: { min: 10, max: 3000 }
} as const

/** Скрытое поле-ловушка: люди его не видят и не заполняют */
export const CONTACT_HONEYPOT_FIELD = 'website'
