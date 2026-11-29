import { deleteCookie, getCookie, useSession, type H3Event, type SessionConfig } from 'h3'
import { ADMIN_SESSION_NAME } from './adminSessionConfig'

export type AdminSessionData = {
    isAdmin?: boolean
    /** Момент входа: по нему позже можно показать, когда сессия началась */
    issuedAt?: number
}

const openSession = async (event: H3Event, config: SessionConfig) =>
    useSession<AdminSessionData>(event, config)

/**
 * Данные сессии или пустой объект.
 * Без cookie сразу выходим: иначе h3 создаст и отправит новую пустую сессию
 * каждому, кто просто открыл `/admin`.
 */
export const readAdminSession = async (
    event: H3Event,
    config: SessionConfig
): Promise<AdminSessionData> => {
    if (!getCookie(event, config.name ?? ADMIN_SESSION_NAME)) return {}

    const session = await openSession(event, config)

    return session.data ?? {}
}

/** Ставит запечатанную cookie администратора */
export const setAdminSession = async (event: H3Event, config: SessionConfig): Promise<void> => {
    const session = await openSession(event, config)

    await session.update({ isAdmin: true, issuedAt: Date.now() })
}

/** Очищает данные сессии и удаляет cookie из браузера */
export const clearAdminSession = async (event: H3Event, config: SessionConfig): Promise<void> => {
    const session = await openSession(event, config)

    await session.clear()
    deleteCookie(event, config.name ?? ADMIN_SESSION_NAME, { ...config.cookie, maxAge: 0 })
}

export const checkIsAdminSession = (session: AdminSessionData | undefined): boolean =>
    session?.isAdmin === true
