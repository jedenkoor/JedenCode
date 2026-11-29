import { createError, defineEventHandler, getRequestIP, readBody } from 'h3'
import { checkIsAdminPassword } from '../../utils/admin/password'
import { checkIsAllowedOrigin, setAdminNoStore } from '../../utils/admin/request'
import { checkIsAdminAuthConfigured, getAdminPasswordHash, getAdminSessionConfig } from '../../utils/admin/env'
import {
    checkIsLoginBlocked,
    registerLoginFailure,
    resetLoginAttempts
} from '../../utils/admin/loginRateLimit'
import { setAdminSession } from '../../utils/admin/session'

/** Вход в админку: пароль сверяется с хешем из окружения */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    if (!checkIsAllowedOrigin(event)) {
        throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }

    if (!checkIsAdminAuthConfigured()) {
        console.error('[admin] auth is not configured: check NUXT_ADMIN_PASSWORD_HASH and NUXT_ADMIN_SESSION_SECRET')

        throw createError({ statusCode: 503, statusMessage: 'Admin auth is not configured' })
    }

    const ip = getRequestIP(event, { xForwardedFor: true }) ?? null

    if (checkIsLoginBlocked(ip)) {
        throw createError({ statusCode: 429, statusMessage: 'Too many attempts' })
    }

    const body = await readBody<{ password?: unknown }>(event).catch(() => null)
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!password || !checkIsAdminPassword(password, getAdminPasswordHash())) {
        registerLoginFailure(ip)

        throw createError({ statusCode: 401, statusMessage: 'Invalid password' })
    }

    resetLoginAttempts(ip)
    await setAdminSession(event, getAdminSessionConfig())

    return { ok: true }
})
