import type { APIRequestContext } from '@playwright/test'
import { expect, test } from './fixtures'

const fetchCvUrl = async (request: APIRequestContext, locale: 'en' | 'ru'): Promise<string> => {
    const response = await request.get(`/api/profile?locale=${locale}`)

    expect(response.status()).toBe(200)

    return ((await response.json()) as { cvUrl: string }).cvUrl
}

test.describe('Резюме', () => {
    test('на английской версии предлагает EN-файл и он открывается', async ({ page, request }) => {
        const cvUrl = await fetchCvUrl(request, 'en')

        await page.goto('/')
        await expect(page.locator('.profile-contacts__action[download]')).toHaveAttribute(
            'href',
            cvUrl
        )

        const response = await request.get(cvUrl)

        expect(response.status()).toBe(200)
        expect(response.headers()['content-type']).toContain('application/pdf')
    })

    test('на русской версии предлагает RU-файл', async ({ page, request }) => {
        const cvUrl = await fetchCvUrl(request, 'ru')

        await page.goto('/ru')
        await expect(page.locator('.profile-contacts__action[download]')).toHaveAttribute(
            'href',
            cvUrl
        )
    })
})
