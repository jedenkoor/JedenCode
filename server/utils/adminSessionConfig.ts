import type { SessionConfig } from 'h3'

export const ADMIN_SESSION_NAME = 'admin_session'

/** Неделя: за это время владелец успевает зайти, но украденная cookie стареет */
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7

/** h3 не принимает секрет короче 32 символов */
export const ADMIN_SESSION_SECRET_MIN_LENGTH = 32

/** Конфиг сессии без обращения к окружению: удобно проверять в тестах */
export const buildAdminSessionConfig = (secret: string, isSecure: boolean): SessionConfig => ({
    password: secret,
    name: ADMIN_SESSION_NAME,
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
    cookie: {
        httpOnly: true,
        secure: isSecure,
        sameSite: 'lax',
        path: '/'
    }
})
