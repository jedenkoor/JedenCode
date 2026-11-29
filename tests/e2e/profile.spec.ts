import { expect, test } from '@playwright/test'

test.describe('Профиль', () => {
    test('API отдаёт локализованный профиль на английском', async ({ request }) => {
        const response = await request.get('/api/profile?locale=en')
        const profile = (await response.json()) as {
            fullName: string
            title: string
            cvUrl: string
            contacts: unknown[]
            experience: unknown[]
            skills: unknown[]
        }

        expect(response.status()).toBe(200)
        expect(profile.fullName).toBe('Daniil Kuzmin')
        expect(profile.title).toBe('Senior Frontend Developer (Vue / Nuxt)')
        expect(profile.cvUrl).toBe('/cv/daniil-kuzmin-frontend-developer-en.pdf')
        expect(profile.contacts).toHaveLength(5)
        expect(profile.experience).toHaveLength(4)
        expect(profile.skills).toHaveLength(8)
    })

    test('API отдаёт профиль на русском', async ({ request }) => {
        const response = await request.get('/api/profile?locale=ru')
        const profile = (await response.json()) as { title: string; cvUrl: string }

        expect(response.status()).toBe(200)
        expect(profile.title).toContain('разработчик')
        expect(profile.cvUrl).toBe('/cv/daniil-kuzmin-frontend-developer-ru.pdf')
    })

    test('API отклоняет неподдерживаемую локаль', async ({ request }) => {
        const response = await request.get('/api/profile?locale=de')

        expect(response.status()).toBe(400)
    })

    test('главная показывает профиль из базы', async ({ page }) => {
        await page.goto('/')

        await expect(page.locator('.profile-overview__name')).toHaveText('Daniil Kuzmin')
        await expect(page.locator('.profile-experience__job')).toHaveCount(4)
        await expect(page.locator('.profile-experience__job-company').first()).toContainText('Elisoft')
        await expect(page.locator('.profile-block [role="status"]')).toHaveCount(0)
    })

    test('русская главная показывает переведённый профиль', async ({ page }) => {
        await page.goto('/ru')

        await expect(page.locator('.profile-overview__role')).toContainText('разработчик')
        await expect(page.locator('.profile-experience__job')).toHaveCount(4)
    })

    test('профиль попадает в серверный HTML без JavaScript', async ({ request }) => {
        const response = await request.get('/')
        const html = await response.text()

        expect(response.status()).toBe(200)
        expect(html).toContain('Daniil Kuzmin')
        expect(html).toContain('Leadgid')
    })
})
