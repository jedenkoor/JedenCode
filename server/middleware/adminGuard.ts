import { createError, defineEventHandler, getRequestURL, sendRedirect, setHeader } from 'h3'
import { checkIsAdminAuthConfigured, getAdminSessionConfig } from '../utils/admin/env'
import {
    checkIsAdminApiPath,
    checkIsAdminPagePath,
    checkIsPublicAdminPath,
    stripLocalePrefix
} from '../utils/admin/guardPaths'
import { checkIsAdminSession, readAdminSession } from '../utils/admin/session'

const ADMIN_LOGIN_URL = '/admin/login'

/**
 * Закрывает админку на сервере: страницы уводят на форму входа,
 * админский API отвечает 401. Публичные пути (`/api/admin/login` и т.п.)
 * пропускаются, иначе войти было бы невозможно.
 */
export default defineEventHandler(async event => {
    const pathname = stripLocalePrefix(getRequestURL(event).pathname)
    const isAdminPage = checkIsAdminPagePath(pathname)
    const isAdminApi = checkIsAdminApiPath(pathname)

    if (!isAdminPage && !isAdminApi) return

    setHeader(event, 'x-robots-tag', 'noindex')

    if (isAdminPage) setHeader(event, 'cache-control', 'no-store')

    if (checkIsPublicAdminPath(pathname)) return

    const deny = (): never | Promise<void> => {
        if (isAdminApi) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })

        return sendRedirect(event, ADMIN_LOGIN_URL, 302)
    }

    if (!checkIsAdminAuthConfigured()) return deny()

    const session = await readAdminSession(event, getAdminSessionConfig())

    if (checkIsAdminSession(session)) return

    return deny()
})
