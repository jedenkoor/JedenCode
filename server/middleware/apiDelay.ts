import { defineEventHandler, getRequestURL } from 'h3'

const parseDelay = (value: string | undefined): number => {
    const delay = Number(value ?? 0)

    return Number.isFinite(delay) && delay > 0 ? delay : 0
}

/**
 * Искусственная задержка API для локальной проверки прелоадеров.
 * Работает только в `nuxt dev` и включается переменной NUXT_API_DELAY_MS (например, 1500).
 * В собранный сервер не попадает: ветка вырезается при сборке.
 */
export default defineEventHandler(async event => {
    if (!import.meta.dev) return

    const delay = parseDelay(process.env.NUXT_API_DELAY_MS)

    if (!delay) return
    if (!getRequestURL(event).pathname.startsWith('/api/')) return

    await new Promise(resolve => setTimeout(resolve, delay))
})
