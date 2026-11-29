import { describe, expect, it } from 'vitest'
import {
    ADMIN_SESSION_MAX_AGE_SECONDS,
    ADMIN_SESSION_NAME,
    ADMIN_SESSION_SECRET_MIN_LENGTH,
    buildAdminSessionConfig
} from '../../../server/utils/admin/sessionConfig'

const SECRET = 's'.repeat(ADMIN_SESSION_SECRET_MIN_LENGTH)

describe('buildAdminSessionConfig', () => {
    it('задаёт имя cookie, секрет и срок в неделю', () => {
        const config = buildAdminSessionConfig(SECRET, false)

        expect(config.name).toBe(ADMIN_SESSION_NAME)
        expect(config.password).toBe(SECRET)
        expect(config.maxAge).toBe(ADMIN_SESSION_MAX_AGE_SECONDS)
        expect(ADMIN_SESSION_MAX_AGE_SECONDS).toBe(60 * 60 * 24 * 7)
    })

    it('ставит защитные флаги cookie', () => {
        expect(buildAdminSessionConfig(SECRET, true).cookie).toMatchObject({
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            path: '/'
        })
    })

    it('отключает secure для локальной разработки', () => {
        expect(buildAdminSessionConfig(SECRET, false).cookie).toMatchObject({ secure: false })
    })
})
