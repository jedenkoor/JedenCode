import { createError, defineEventHandler, getRequestURL } from 'h3'

/** Какие API можно «уронить» локально: NUXT_API_FAIL=projects */
const FORCED_ERROR_PATHS: Record<string, string> = {
    projects: '/api/projects'
}

/**
 * Локальная проверка состояния ошибки: при NUXT_API_FAIL=projects
 * запросы к /api/projects отвечают 500. Работает только в `nuxt dev`,
 * в собранный сервер ветка не попадает.
 */
export default defineEventHandler(event => {
    if (!import.meta.dev) return

    const target = process.env.NUXT_API_FAIL

    if (!target) return

    const forcedPath = FORCED_ERROR_PATHS[target]

    if (forcedPath && getRequestURL(event).pathname.startsWith(forcedPath)) {
        throw createError({ statusCode: 500, statusMessage: 'Forced API error' })
    }
})
