import { createError, defineEventHandler, getQuery } from 'h3'
import { checkIsAppLocale, DEFAULT_LOCALE } from '@/shared/constants'
import { loadProfile } from '../repositories/profile'

/** Публичный профиль: данные из MySQL, локализация на сервере. */
export default defineEventHandler(async event => {
    const rawLocale = getQuery(event).locale
    const locale = rawLocale === undefined ? DEFAULT_LOCALE : rawLocale

    if (!checkIsAppLocale(locale)) {
        throw createError({ statusCode: 400, statusMessage: 'Unsupported locale' })
    }

    return loadProfile(locale)
})
