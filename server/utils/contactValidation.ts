import { CONTACT_LIMITS } from '@/shared/constants'

/** Код ошибки поля: текст подставляет клиент из локалей */
export type ContactFieldError = 'required' | 'tooShort' | 'tooLong' | 'invalidChars'

export type ContactInput = {
    name: string
    contact: string
    message: string
}

export type ContactErrors = Partial<Record<keyof ContactInput, ContactFieldError>>

export type ContactValidationResult =
    | { ok: true; value: ContactInput }
    | { ok: false; errors: ContactErrors }

const CONTACT_FIELDS = ['name', 'contact', 'message'] as const

/** Управляющие символы, кроме табуляции и переводов строк */
const CONTROL_CHARS_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/

const readString = (payload: Record<string, unknown>, field: keyof ContactInput): string => {
    const value = payload[field]

    return typeof value === 'string' ? value.trim() : ''
}

const validateField = (value: string, limits: { readonly min: number; readonly max: number }): ContactFieldError | undefined => {
    if (!value) return 'required'
    if (value.length < limits.min) return 'tooShort'
    if (value.length > limits.max) return 'tooLong'
    if (CONTROL_CHARS_PATTERN.test(value)) return 'invalidChars'

    return undefined
}

/**
 * Проверяет тело запроса формы обратной связи.
 * Не бросает исключений: и non-object, и мусор в полях дают набор ошибок.
 */
export const parseContactInput = (payload: unknown): ContactValidationResult => {
    const source = typeof payload === 'object' && payload !== null && !Array.isArray(payload)
        ? (payload as Record<string, unknown>)
        : {}

    const value: ContactInput = {
        name: readString(source, 'name'),
        contact: readString(source, 'contact'),
        message: readString(source, 'message')
    }

    const errors: ContactErrors = {}

    for (const field of CONTACT_FIELDS) {
        const error = validateField(value[field], CONTACT_LIMITS[field])

        if (error) errors[field] = error
    }

    return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value }
}
