import { createError, defineEventHandler, getQuery } from 'h3'
import { checkIsAppLocale, DEFAULT_LOCALE } from '@/shared/constants'
import { listProjects } from '../repositories/projects'

/** Публичный список проектов: данные из MySQL, локализация на сервере. */
export default defineEventHandler(async event => {
    const rawLocale = getQuery(event).locale
    const locale = rawLocale === undefined ? DEFAULT_LOCALE : rawLocale

    if (!checkIsAppLocale(locale)) {
        throw createError({ statusCode: 400, statusMessage: 'Unsupported locale' })
    }

    return listProjects(locale)
})
