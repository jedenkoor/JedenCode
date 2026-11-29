import { APP_LOCALES, DEFAULT_LOCALE } from '@/shared/constants'

const ADMIN_PAGE_PATH = '/admin'
const ADMIN_API_PATH = '/api/admin'

/** Языки, у которых есть префикс в URL (`/ru/admin` — тот же раздел) */
const LOCALE_PREFIXES = APP_LOCALES.filter(locale => locale !== DEFAULT_LOCALE).map(locale => `/${locale}`)

export const ADMIN_LOGIN_PAGE_PATH = '/admin/login'

/** Пути API, доступные без входа: сам вход, состояние сессии и выход */
export const ADMIN_API_PUBLIC_PATHS = ['/api/admin/login', '/api/admin/session', '/api/admin/logout']

/** Отбрасывает языковой префикс: `/ru/admin` → `/admin` */
export const stripLocalePrefix = (pathname: string): string => {
    for (const prefix of LOCALE_PREFIXES) {
        if (pathname === prefix) return '/'
        if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length)
    }

    return pathname
}

const checkIsPathWithin = (pathname: string, base: string): boolean =>
    pathname === base || pathname.startsWith(`${base}/`)

export const checkIsAdminPagePath = (pathname: string): boolean =>
    checkIsPathWithin(pathname, ADMIN_PAGE_PATH)

export const checkIsAdminApiPath = (pathname: string): boolean =>
    checkIsPathWithin(pathname, ADMIN_API_PATH)

export const checkIsPublicAdminPath = (pathname: string): boolean =>
    pathname === ADMIN_LOGIN_PAGE_PATH || ADMIN_API_PUBLIC_PATHS.includes(pathname)
