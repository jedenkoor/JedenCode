import { expect, test } from './fixtures'
import type { APIRequestContext, Page } from '@playwright/test'
import { TEST_ADMIN_PASSWORD } from '../helpers/adminCredentials'

type AdminProfileExperience = {
    achievements: Array<{ textEn: string; textRu: string }>
}

type AdminProfile = {
    experience: AdminProfileExperience[]
}

type PublicProfile = {
    experience: Array<{ achievements: string[] }>
}

let originalProfile: Record<string, unknown> | undefined
let checkIsProfileChanged = false

const login = async (page: Page): Promise<void> => {
    const response = await page.request.post('/api/admin/login', {
        data: { password: TEST_ADMIN_PASSWORD }
    })

    expect(response.status()).toBe(200)

    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: 'Панель управления' })).toBeVisible()
}

const fetchAdminProfile = async (request: APIRequestContext): Promise<AdminProfile> => {
    const response = await request.get('/api/admin/profile')

    expect(response.status()).toBe(200)

    return (await response.json()) as AdminProfile
}

test.describe('Админка профиля', () => {
    test.beforeEach(async ({ page }) => {
        await login(page)

        const response = await page.request.get('/api/admin/profile')

        expect(response.status()).toBe(200)

        originalProfile = (await response.json()) as Record<string, unknown>
        checkIsProfileChanged = false
    })

    test.afterEach(async ({ page }) => {
        if (!checkIsProfileChanged || !originalProfile) return

        const response = await page.request.put('/api/admin/profile', {
            data: originalProfile
        })

        expect(response.status()).toBe(200)
    })

    test('сохраняет профиль и восстанавливает исходные данные', async ({ page }) => {
        const original = originalProfile as unknown as AdminProfile
        const originalText = original.experience[0]?.achievements[0]?.textEn

        if (!originalText) throw new Error('в профиле нет первого достижения')

        const updatedText = `${originalText} [e2e]`

        await page.goto('/admin/profile')
        await expect(page.getByRole('heading', { name: 'Профиль и опыт' })).toBeVisible()
        await expect(page.getByRole('tab')).toHaveCount(6)

        await page.getByRole('tab', { name: 'Опыт' }).click()
        await expect(page.locator('#profile-experience-0-is-published')).toHaveCount(0)

        const achievementField = page.locator(
            '#profile-experience-0-achievements-0-text-en'
        )

        await expect(achievementField).toHaveValue(originalText)
        await achievementField.fill(updatedText)

        checkIsProfileChanged = true
        await page.getByRole('button', { name: 'Сохранить' }).click()
        await expect(
            page.locator('.toast-host__title', { hasText: 'Профиль сохранён' })
        ).toBeVisible()

        const saved = await fetchAdminProfile(page.request)

        expect(saved.experience[0]?.achievements[0]?.textEn).toBe(updatedText)

        await page.reload()
        await page.getByRole('tab', { name: 'Опыт' }).click()
        await expect(
            page.locator('#profile-experience-0-achievements-0-text-en')
        ).toHaveValue(updatedText)

        const publicResponse = await page.request.get('/api/profile?locale=en')

        expect(publicResponse.status()).toBe(200)

        const publicProfile = (await publicResponse.json()) as PublicProfile

        expect(publicProfile.experience[0]?.achievements).toContain(updatedText)
    })
})
