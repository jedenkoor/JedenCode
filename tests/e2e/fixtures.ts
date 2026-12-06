import { expect, test as base } from '@playwright/test'

type RuntimeErrors = {
    pageErrors: string[]
    serverErrors: string[]
}

/**
 * Автофикстура e2e: после каждого теста падает на uncaught JS-ошибках и ответах 5xx.
 * Для тестов, где 5xx ожидаем, добавьте аннотацию `allow-http-5xx`.
 */
export const test = base.extend<{ runtimeErrors: RuntimeErrors }>({
    runtimeErrors: [
        async ({ page }, use, testInfo) => {
            const runtimeErrors: RuntimeErrors = { pageErrors: [], serverErrors: [] }

            page.on('pageerror', error => runtimeErrors.pageErrors.push(error.message))
            page.on('response', response => {
                if (response.status() >= 500) {
                    runtimeErrors.serverErrors.push(`${response.status()} ${response.url()}`)
                }
            })

            await use(runtimeErrors)

            const allowHttpErrors = testInfo.annotations.some(
                annotation => annotation.type === 'allow-http-5xx'
            )

            if (!allowHttpErrors) {
                expect(
                    runtimeErrors.serverErrors,
                    `Неожиданные ответы 5xx: ${runtimeErrors.serverErrors.join(', ')}`
                ).toHaveLength(0)
            }

            expect(
                runtimeErrors.pageErrors,
                `Необработанные JS-ошибки: ${runtimeErrors.pageErrors.join('; ')}`
            ).toHaveLength(0)
        },
        { auto: true }
    ]
})

export { expect }
