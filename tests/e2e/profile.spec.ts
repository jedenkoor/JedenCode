import { expect, test, type APIRequestContext } from '@playwright/test'

type ApiContact = {
    kind: string
    label: string
    href: string
    isExternal: boolean
}

type ApiExperience = {
    company: string
    role: string
    period: string
    projects: unknown[]
    achievements: string[]
}

type ApiSkillGroup = {
    title: string
    items: string[]
}

type ApiProfile = {
    fullName: string
    title: string
    headline: string
    summary: string
    location: string
    experienceYears: number
    cvUrl: string
    contacts: ApiContact[]
    experience: ApiExperience[]
    education: unknown[]
    languages: unknown[]
    skills: ApiSkillGroup[]
}

const fetchProfile = async (request: APIRequestContext, locale: 'en' | 'ru'): Promise<ApiProfile> => {
    const response = await request.get(`/api/profile?locale=${locale}`)

    expect(response.status()).toBe(200)

    return (await response.json()) as ApiProfile
}

test.describe('Профиль', () => {
    test('API отдаёт локализованный профиль на английском', async ({ request }) => {
        const profile = await fetchProfile(request, 'en')

        expect(profile.fullName.trim()).not.toBe('')
        expect(profile.title.trim()).not.toBe('')
        expect(profile.summary.trim()).not.toBe('')
        expect(profile.cvUrl).toMatch(/-en\.pdf$/)

        expect(profile.contacts.length).toBeGreaterThan(0)
        for (const contact of profile.contacts) {
            expect(contact.label.trim()).not.toBe('')
            expect(contact.href.trim()).not.toBe('')
        }

        expect(profile.experience.length).toBeGreaterThan(0)
        for (const job of profile.experience) {
            expect(job.company.trim()).not.toBe('')
            expect(job.role.trim()).not.toBe('')
            expect(job.period.trim()).not.toBe('')
            expect(Array.isArray(job.achievements)).toBe(true)
        }

        expect(profile.skills.length).toBeGreaterThan(0)
        for (const group of profile.skills) {
            expect(group.title.trim()).not.toBe('')
            expect(Array.isArray(group.items)).toBe(true)
        }
    })

    test('API отдаёт профиль на русском', async ({ request }) => {
        const ru = await fetchProfile(request, 'ru')
        const en = await fetchProfile(request, 'en')

        expect(ru.cvUrl).toMatch(/-ru\.pdf$/)
        expect(
            ru.title !== en.title || ru.summary !== en.summary || ru.location !== en.location
        ).toBe(true)
    })

    test('API отклоняет неподдерживаемую локаль', async ({ request }) => {
        const response = await request.get('/api/profile?locale=de')

        expect(response.status()).toBe(400)
    })

    test('главная показывает профиль из базы', async ({ page, request }) => {
        const profile = await fetchProfile(request, 'en')

        expect(profile.experience.length).toBeGreaterThan(0)

        const firstJob = profile.experience[0]!

        await page.goto('/')

        await expect(page.locator('.profile-overview__name')).toHaveText(profile.fullName)
        await expect(page.locator('.profile-experience__job')).toHaveCount(profile.experience.length)
        await expect(page.locator('.profile-experience__job-company').first()).toContainText(firstJob.company)
        await expect(page.locator('.profile-block [role="status"]')).toHaveCount(0)
    })

    test('русская главная показывает переведённый профиль', async ({ page, request }) => {
        const profile = await fetchProfile(request, 'ru')

        await page.goto('/ru')

        await expect(page.locator('.profile-overview__role')).toContainText(profile.title)
        await expect(page.locator('.profile-experience__job')).toHaveCount(profile.experience.length)
    })

    test('профиль попадает в серверный HTML без JavaScript', async ({ request }) => {
        const profile = await fetchProfile(request, 'en')

        expect(profile.experience.length).toBeGreaterThan(0)

        const firstJob = profile.experience[0]!

        const response = await request.get('/')
        const html = await response.text()

        expect(response.status()).toBe(200)
        expect(html).toContain(profile.fullName)
        expect(html).toContain(firstJob.company)
    })
})
