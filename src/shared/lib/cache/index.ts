/** Данные API вместе с отметкой времени: нужны для TTL-кеша. */
export type CachePayload<T> = {
    data: T
    fetchedAt: number
}

/** Время жизни кеша по умолчанию для API-ответов. */
export const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000

/** Свежий ли закешированный ответ на момент `now`. */
export const checkIsCacheFresh = (
    payload: Pick<CachePayload<unknown>, 'fetchedAt'> | undefined,
    ttlMs: number = DEFAULT_CACHE_TTL_MS,
    now: number = Date.now()
): boolean => {
    if (!payload?.fetchedAt) return false

    return now - payload.fetchedAt < ttlMs
}
