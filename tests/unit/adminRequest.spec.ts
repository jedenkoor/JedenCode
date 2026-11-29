import { describe, expect, it } from 'vitest'
import { createEvent, type H3Event } from 'h3'
import { IncomingMessage, ServerResponse } from 'node-mock-http'
import { checkIsAllowedOrigin, setAdminNoStore } from '../../server/utils/adminRequest'

const createTestEvent = (headers: Record<string, string> = {}): { event: H3Event; response: ServerResponse } => {
    const request = new IncomingMessage({ url: '/' })

    Object.assign(request.headers, headers)

    const response = new ServerResponse(request)

    return { event: createEvent(request, response), response }
}

describe('checkIsAllowedOrigin', () => {
    it('пропускает запрос без Origin', () => {
        const { event } = createTestEvent({ host: 'jedenkoor.com' })

        expect(checkIsAllowedOrigin(event)).toBe(true)
    })

    it('пропускает запрос с тем же хостом', () => {
        const { event } = createTestEvent({ host: 'jedenkoor.com', origin: 'https://jedenkoor.com' })

        expect(checkIsAllowedOrigin(event)).toBe(true)
    })

    it('сравнивает хосты без учёта порта', () => {
        const { event } = createTestEvent({ host: 'localhost:3000', origin: 'http://localhost:3000' })

        expect(checkIsAllowedOrigin(event)).toBe(true)
    })

    it('отклоняет чужой Origin', () => {
        const { event } = createTestEvent({ host: 'jedenkoor.com', origin: 'https://evil.example' })

        expect(checkIsAllowedOrigin(event)).toBe(false)
    })

    it('отклоняет битый Origin', () => {
        const { event } = createTestEvent({ host: 'jedenkoor.com', origin: 'not-a-url' })

        expect(checkIsAllowedOrigin(event)).toBe(false)
    })
})

describe('setAdminNoStore', () => {
    it('запрещает кеширование ответа', () => {
        const { event, response } = createTestEvent()

        setAdminNoStore(event)

        expect(response.getHeader('cache-control')).toBe('no-store')
    })
})
