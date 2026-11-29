import { describe, expect, it, vi } from 'vitest'
import { createEvent, type H3Event } from 'h3'
import { IncomingMessage, ServerResponse } from 'node-mock-http'
import { ADMIN_SESSION_MAX_AGE_SECONDS, buildAdminSessionConfig } from '../../server/utils/adminSessionConfig'
import {
    checkIsAdminSession,
    clearAdminSession,
    readAdminSession,
    setAdminSession
} from '../../server/utils/adminSession'

const SECRET = 's'.repeat(32)
const OTHER_SECRET = 'o'.repeat(32)
const config = buildAdminSessionConfig(SECRET, false)

const createTestEvent = (cookie?: string): { event: H3Event; response: ServerResponse } => {
    const request = new IncomingMessage({ url: '/' })

    if (cookie) request.headers.cookie = cookie

    const response = new ServerResponse(request)

    return { event: createEvent(request, response), response }
}

const takeCookiePair = (response: ServerResponse): string =>
    String(response.getHeader('set-cookie') ?? '').split(';')[0] ?? ''

describe('adminSession', () => {
    it('без cookie сессии нет', async () => {
        const { event } = createTestEvent()

        expect(checkIsAdminSession(await readAdminSession(event, config))).toBe(false)
    })

    it('ставит запечатанную cookie с защитными флагами', async () => {
        const { event, response } = createTestEvent()

        await setAdminSession(event, config)

        const setCookie = String(response.getHeader('set-cookie'))

        expect(setCookie.startsWith(`${'admin_session'}=`)).toBe(true)
        expect(setCookie).toContain('HttpOnly')
        expect(setCookie).toContain('SameSite=Lax')
        expect(setCookie).toContain('Path=/')
        expect(setCookie).not.toContain('isAdmin')
    })

    it('читает сессию из cookie и отдаёт момент входа', async () => {
        const first = createTestEvent()
        await setAdminSession(first.event, config)

        const second = createTestEvent(takeCookiePair(first.response))
        const session = await readAdminSession(second.event, config)

        expect(checkIsAdminSession(session)).toBe(true)
        expect(typeof session.issuedAt).toBe('number')
    })

    it('не принимает подделанную cookie', async () => {
        const { event } = createTestEvent('admin_session=Fe26.2**forged')

        expect(checkIsAdminSession(await readAdminSession(event, config))).toBe(false)
    })

    it('не принимает cookie, подписанную другим секретом', async () => {
        const first = createTestEvent()
        await setAdminSession(first.event, config)

        const second = createTestEvent(takeCookiePair(first.response))
        const session = await readAdminSession(second.event, buildAdminSessionConfig(OTHER_SECRET, false))

        expect(checkIsAdminSession(session)).toBe(false)
    })

    it('не принимает истёкшую сессию', async () => {
        const first = createTestEvent()
        await setAdminSession(first.event, config)
        const cookie = takeCookiePair(first.response)

        vi.useFakeTimers()
        vi.setSystemTime(Date.now() + (ADMIN_SESSION_MAX_AGE_SECONDS + 60) * 1000)

        try {
            const expired = createTestEvent(cookie)
            const session = await readAdminSession(expired.event, config)

            expect(checkIsAdminSession(session)).toBe(false)
        } finally {
            vi.useRealTimers()
        }
    })

    it('не отправляет cookie, если её ещё нет', async () => {
        const { event, response } = createTestEvent()

        expect(checkIsAdminSession(await readAdminSession(event, config))).toBe(false)
        expect(response.getHeader('set-cookie')).toBeUndefined()
    })

    it('очищает сессию и удаляет cookie', async () => {
        const { event, response } = createTestEvent()

        await setAdminSession(event, config)
        await clearAdminSession(event, config)

        expect(String(response.getHeader('set-cookie'))).toContain('Max-Age=0')

        const afterClear = createTestEvent('admin_session=')
        expect(checkIsAdminSession(await readAdminSession(afterClear.event, config))).toBe(false)
    })
})
