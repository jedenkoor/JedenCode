import { defineEventHandler, getRequestURL } from 'h3'

const parseDelay = (value: string | undefined): number => {
    const delay = Number(value ?? 0)

    return Number.isFinite(delay) && delay > 0 ? delay : 0
}

/**
 * Искусственная задержка API для локальной проверки прелоадеров.
 * Включается только переменной NUXT_API_DELAY_MS (например, 1500).
 * В проде переменной нет, поэтому задержка равна нулю.
 */
export default defineEventHandler(async event => {
    const delay = parseDelay(process.env.NUXT_API_DELAY_MS)

    if (!delay) return
    if (!getRequestURL(event).pathname.startsWith('/api/')) return

    await new Promise(resolve => setTimeout(resolve, delay))
})
