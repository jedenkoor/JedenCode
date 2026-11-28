import { createError, defineEventHandler, getRequestURL } from 'h3'

/** Какие API можно «уронить» локально: NUXT_API_FAIL=projects */
const FORCED_ERROR_PATHS: Record<string, string> = {
    projects: '/api/projects'
}

/**
 * Локальная проверка состояния ошибки: при NUXT_API_FAIL=projects
 * запросы к /api/projects отвечают 500. В проде переменной нет.
 */
export default defineEventHandler(event => {
    const target = process.env.NUXT_API_FAIL

    if (!target) return

    const forcedPath = FORCED_ERROR_PATHS[target]

    if (forcedPath && getRequestURL(event).pathname.startsWith(forcedPath)) {
        throw createError({ statusCode: 500, statusMessage: 'Forced API error' })
    }
})
