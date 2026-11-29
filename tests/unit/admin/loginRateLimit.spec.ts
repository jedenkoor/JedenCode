import { describe, expect, it } from 'vitest'
import {
    ADMIN_LOGIN_MAX_ATTEMPTS,
    ADMIN_LOGIN_WINDOW_MS,
    checkIsLoginBlocked,
    registerLoginFailure,
    resetLoginAttempts
} from '../../../server/utils/admin/loginRateLimit'

const START = 1_700_000_000_000

describe('adminLoginRateLimit', () => {
    it('сначала не блокирует', () => {
        expect(checkIsLoginBlocked('203.0.113.1', START)).toBe(false)
    })

    it('блокирует после исчерпания попыток', () => {
        const ip = '203.0.113.2'

        for (let attempt = 0; attempt < ADMIN_LOGIN_MAX_ATTEMPTS; attempt += 1) {
            registerLoginFailure(ip, START)
        }

        expect(checkIsLoginBlocked(ip, START)).toBe(true)
    })

    it('не блокирует, пока попыток меньше лимита', () => {
        const ip = '203.0.113.3'

        for (let attempt = 0; attempt < ADMIN_LOGIN_MAX_ATTEMPTS - 1; attempt += 1) {
            registerLoginFailure(ip, START)
        }

        expect(checkIsLoginBlocked(ip, START)).toBe(false)
    })

    it('снимает блокировку после окна', () => {
        const ip = '203.0.113.4'

        for (let attempt = 0; attempt < ADMIN_LOGIN_MAX_ATTEMPTS; attempt += 1) {
            registerLoginFailure(ip, START)
        }

        expect(checkIsLoginBlocked(ip, START)).toBe(true)
        expect(checkIsLoginBlocked(ip, START + ADMIN_LOGIN_WINDOW_MS)).toBe(false)
    })

    it('считает окно заново после истечения', () => {
        const ip = '203.0.113.5'

        registerLoginFailure(ip, START)
        registerLoginFailure(ip, START + ADMIN_LOGIN_WINDOW_MS)
        registerLoginFailure(ip, START + ADMIN_LOGIN_WINDOW_MS)

        expect(checkIsLoginBlocked(ip, START + ADMIN_LOGIN_WINDOW_MS)).toBe(false)
    })

    it('сбрасывает счётчик после успешного входа', () => {
        const ip = '203.0.113.6'

        for (let attempt = 0; attempt < ADMIN_LOGIN_MAX_ATTEMPTS; attempt += 1) {
            registerLoginFailure(ip, START)
        }

        resetLoginAttempts(ip)

        expect(checkIsLoginBlocked(ip, START)).toBe(false)
    })

    it('ведёт счёт отдельно для каждого IP', () => {
        for (let attempt = 0; attempt < ADMIN_LOGIN_MAX_ATTEMPTS; attempt += 1) {
            registerLoginFailure('203.0.113.7', START)
        }

        expect(checkIsLoginBlocked('203.0.113.7', START)).toBe(true)
        expect(checkIsLoginBlocked('203.0.113.8', START)).toBe(false)
    })

    it('считает попытки без IP в отдельную корзину', () => {
        for (let attempt = 0; attempt < ADMIN_LOGIN_MAX_ATTEMPTS; attempt += 1) {
            registerLoginFailure(null, START)
        }

        expect(checkIsLoginBlocked(null, START)).toBe(true)
        expect(checkIsLoginBlocked('203.0.113.9', START)).toBe(false)
    })
})
