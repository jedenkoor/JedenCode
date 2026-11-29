import { createError, defineEventHandler } from 'h3'
import { checkIsAllowedOrigin, setAdminNoStore } from '../../utils/admin/request'
import { checkIsAdminAuthConfigured, getAdminSessionConfig } from '../../utils/admin/env'
import { clearAdminSession } from '../../utils/admin/session'

/** Выход: данные сессии стираются, cookie удаляется */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    if (!checkIsAllowedOrigin(event)) {
        throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
    }

    if (checkIsAdminAuthConfigured()) {
        await clearAdminSession(event, getAdminSessionConfig())
    }

    return { ok: true }
})
