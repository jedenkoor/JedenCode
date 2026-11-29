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

/** Каналы связи в том порядке, в каком они идут в селекте */
export const CONTACT_CHANNELS = ['email', 'telegram', 'whatsapp', 'phone'] as const

export type ContactChannel = (typeof CONTACT_CHANNELS)[number]

export const DEFAULT_CONTACT_CHANNEL: ContactChannel = 'email'

export const checkIsContactChannel = (value: unknown): value is ContactChannel =>
    typeof value === 'string' && CONTACT_CHANNELS.some(channel => channel === value)
