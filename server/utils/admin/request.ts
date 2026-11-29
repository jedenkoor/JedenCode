import { getHeader, getRequestHost, getRouterParam, setHeader, type H3Event } from 'h3'

/**
 * Отсекает запросы с чужим `Origin`: форма логина не должна отправляться
 * со сторонних сайтов. Запросы без заголовка (curl, старые клиенты) пропускаем.
 */
export const checkIsAllowedOrigin = (event: H3Event): boolean => {
    const origin = getHeader(event, 'origin')

    if (!origin) return true

    try {
        const sourceHost = new URL(origin).host.split(':')[0]
        const requestHost = getRequestHost(event).split(':')[0]

        return sourceHost === requestHost
    } catch {
        return false
    }
}

/** Ответы админки не должны попадать в кеш браузера и прокси */
export const setAdminNoStore = (event: H3Event): void => {
    setHeader(event, 'cache-control', 'no-store')
}

/** Числовой параметр маршрута: `undefined`, если он не целое положительное число */
export const readNumericIdParam = (event: H3Event, name = 'id'): number | undefined => {
    const raw = getRouterParam(event, name)

    if (!raw) return undefined

    const value = Number(raw)

    return Number.isInteger(value) && value > 0 ? value : undefined
}
