import { computed, useAsyncData } from '#imports'
import { checkIsCacheFresh, DEFAULT_CACHE_TTL_MS, type CachePayload } from '@/shared/lib/cache'

type UseCachedAsyncDataOptions<TResponse, TResult> = {
    /** Преобразование ответа API в форму для компонента */
    transform?: (response: TResponse) => TResult
    /** Значение до загрузки и при ошибке */
    default?: () => TResult
    /** Сколько живёт кеш; по умолчанию 5 минут */
    ttlMs?: number
}

/**
 * `useAsyncData` с TTL-кешем поверх payload Nuxt.
 *
 * Кастомный `getCachedData` отключает автоочистку payload при размонтировании,
 * поэтому возврат на страницу в пределах TTL не делает новый запрос.
 * На сервере данные дожидаются для SSR, на клиенте — нет, чтобы был виден лоадер.
 */
export async function useCachedAsyncData<TResponse, TResult = TResponse>(
    key: string,
    handler: () => Promise<TResponse>,
    options: UseCachedAsyncDataOptions<TResponse, TResult> = {}
) {
    const transform = options.transform ?? ((response: TResponse) => response as unknown as TResult)
    const ttlMs = options.ttlMs ?? DEFAULT_CACHE_TTL_MS

    const request = useAsyncData<CachePayload<TResult>>(
        key,
        async () => ({
            data: transform(await handler()),
            fetchedAt: Date.now()
        }),
        {
            default: () => ({ data: options.default?.() as TResult, fetchedAt: 0 }),
            getCachedData: (cacheKey, nuxtApp) => {
                const cached = (nuxtApp.payload.data[cacheKey] ?? nuxtApp.static.data[cacheKey]) as
                    | CachePayload<TResult>
                    | undefined

                return checkIsCacheFresh(cached, ttlMs) ? cached : undefined
            }
        }
    )

    if (import.meta.server) await request

    return {
        data: computed(() => request.data.value.data),
        error: request.error,
        pending: request.pending,
        status: request.status,
        refresh: request.refresh
    }
}
