import { defineEventHandler } from 'h3'
import { setAdminNoStore } from '../../utils/adminRequest'
import { checkIsAdminAuthConfigured, getAdminSessionConfig } from '../../utils/adminEnv'
import { checkIsAdminSession, readAdminSession } from '../../utils/adminSession'

/** Текущее состояние входа: нужно странице, чтобы решить, показывать форму или панель */
export default defineEventHandler(async event => {
    setAdminNoStore(event)

    if (!checkIsAdminAuthConfigured()) return { isAdmin: false }

    const session = await readAdminSession(event, getAdminSessionConfig())

    return { isAdmin: checkIsAdminSession(session) }
})
