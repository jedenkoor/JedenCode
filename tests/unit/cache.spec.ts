import { describe, expect, it } from 'vitest'
import { DEFAULT_CACHE_TTL_MS, checkIsCacheFresh } from '@/shared/lib/cache'

const NOW = 1_700_000_000_000

describe('checkIsCacheFresh', () => {
    it('считает свежим ответ в пределах TTL', () => {
        expect(checkIsCacheFresh({ fetchedAt: NOW - 1000 }, DEFAULT_CACHE_TTL_MS, NOW)).toBe(true)
    })

    it('считает устаревшим ответ старше TTL', () => {
        expect(checkIsCacheFresh({ fetchedAt: NOW - DEFAULT_CACHE_TTL_MS - 1 }, DEFAULT_CACHE_TTL_MS, NOW)).toBe(false)
    })

    it('считает устаревшим ответ ровно на границе TTL', () => {
        expect(
            checkIsCacheFresh(
                { fetchedAt: NOW - DEFAULT_CACHE_TTL_MS },
                DEFAULT_CACHE_TTL_MS,
                NOW
            )
        ).toBe(false)
    })

    it('соблюдает переданный TTL', () => {
        expect(checkIsCacheFresh({ fetchedAt: NOW - 500 }, 400, NOW)).toBe(false)
        expect(checkIsCacheFresh({ fetchedAt: NOW - 300 }, 400, NOW)).toBe(true)
    })

    it('считает отсутствие отметки времени промахом кеша', () => {
        expect(checkIsCacheFresh(undefined, DEFAULT_CACHE_TTL_MS, NOW)).toBe(false)
        expect(checkIsCacheFresh({ fetchedAt: 0 }, DEFAULT_CACHE_TTL_MS, NOW)).toBe(false)
    })
})
