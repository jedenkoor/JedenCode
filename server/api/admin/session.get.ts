import { defineEventHandler } from 'h3'
import { setAdminNoStore } from '../../utils/admin/request'
import { checkIsAdminAuthConfigured, getAdminSessionConfig } from '../../utils/admin/env'
import { checkIsAdminSession, readAdminSession } from '../../utils/admin/session'

/** Текущее состояние входа: нужно странице, чтобы решить, показывать форму или панель */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    if (!checkIsAdminAuthConfigured()) return { isAdmin: false }

    const session = await readAdminSession(event, getAdminSessionConfig())

    return { isAdmin: checkIsAdminSession(session) }
})
