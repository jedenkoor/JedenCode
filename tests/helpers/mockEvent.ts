import type { IncomingMessage as NodeIncomingMessage, ServerResponse as NodeServerResponse } from 'node:http'
import { createEvent, type H3Event } from 'h3'
import { IncomingMessage, ServerResponse } from 'node-mock-http'

export type TestEvent = {
    event: H3Event
    response: ServerResponse
}

/**
 * `H3Event` поверх мок-запроса.
 *
 * Типы `node-mock-http` не совпадают с `node:http` (в моке нет `signal` и
 * `[toAsyncStreamable]`), поэтому приведение собрано в одном месте, а не
 * расползается по тестам. Хосты и cookie задаются через `headers`.
 */
export const createTestEvent = (headers: Record<string, string> = {}): TestEvent => {
    const request = new IncomingMessage()

    request.url = '/'
    request.method = 'GET'
    Object.assign(request.headers, headers)

    const response = new ServerResponse(request as unknown as NodeIncomingMessage)

    return {
        event: createEvent(
            request as unknown as NodeIncomingMessage,
            response as unknown as NodeServerResponse
        ),
        response
    }
}
