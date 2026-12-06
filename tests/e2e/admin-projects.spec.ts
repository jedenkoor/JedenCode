import { expect, test } from './fixtures'
import type { APIRequestContext, Page } from '@playwright/test'
import { TEST_ADMIN_PASSWORD } from '../helpers/adminCredentials'

const PROJECT_SLUG = 'e2e-admin-project'
const PROJECT_TITLE_EN = 'E2E admin project'
const PROJECT_TITLE_RU = 'E2E проект админки'
const PROJECT_TITLE_RU_UPDATED = 'E2E проект админки (изменён)'
const PROJECT_DESCRIPTION_EN = 'Temporary project created by the admin CRUD test'
const PROJECT_DESCRIPTION_RU = 'Временный проект, созданный e2e-тестом админки'

type AdminProject = {
    id: number
    slug: string
    titleRu: string
    isPublished: boolean
}

const login = async (page: Page): Promise<void> => {
    const response = await page.request.post('/api/admin/login', {
        data: { password: TEST_ADMIN_PASSWORD }
    })

    expect(response.status()).toBe(200)

    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: 'Панель управления' })).toBeVisible()
}

/** Убирает проект теста, если он остался после упавшего прогона */
const removeLeftovers = async (request: APIRequestContext): Promise<void> => {
    const response = await request.get('/api/admin/projects')

    if (response.status() !== 200) return

    const projects = (await response.json()) as AdminProject[]

    for (const project of projects.filter(item => item.slug === PROJECT_SLUG)) {
        await request.delete(`/api/admin/projects/${project.id}`)
    }
}

const fetchAdminProject = async (
    request: APIRequestContext
): Promise<AdminProject | undefined> => {
    const response = await request.get('/api/admin/projects')
    const projects = (await response.json()) as AdminProject[]

    return projects.find(project => project.slug === PROJECT_SLUG)
}

const fetchPublicSlugs = async (request: APIRequestContext): Promise<string[]> => {
    const response = await request.get('/api/projects?locale=ru')

    expect(response.status()).toBe(200)

    return ((await response.json()) as { slug: string }[]).map(project => project.slug)
}

test.describe('Админка проектов', () => {
    test.beforeEach(async ({ page }) => {
        await login(page)
        await removeLeftovers(page.request)
    })

    test.afterEach(async ({ page }) => {
        await removeLeftovers(page.request)
    })

    test('создаёт, публикует, правит и удаляет проект', async ({ page }) => {
        await page.goto('/admin/projects')
        await page.getByRole('link', { name: 'Создать проект' }).click()
        await expect(page).toHaveURL(/\/admin\/projects\/new$/)

        await page.getByRole('button', { name: 'Сохранить' }).click()
        await expect(page.locator('#project-slug-error')).toHaveText('Обязательное поле')

        await page.locator('#project-slug').fill(PROJECT_SLUG)
        await expect(page.locator('#project-slug-error')).toHaveCount(0)

        await page.locator('#project-title-en').fill(PROJECT_TITLE_EN)
        await page.locator('#project-title-ru').fill(PROJECT_TITLE_RU)
        await page.locator('#project-description-en').fill(PROJECT_DESCRIPTION_EN)
        await page.locator('#project-description-ru').fill(PROJECT_DESCRIPTION_RU)
        await page.locator('#project-demo').fill('https://example.com/')
        await page.locator('#project-image').fill('/images/projects/example.svg')

        await page.locator('#project-type').click()
        await page.getByRole('option', { name: 'Корпоративный сайт' }).click()

        await page.locator('#project-stack').fill('Nuxt 3')
        await page.locator('#project-stack').press('Enter')

        await page.getByRole('button', { name: 'Сохранить' }).click()
        await expect(page).toHaveURL(/\/admin\/projects$/)
        await expect(page.locator('.toast-host__title', { hasText: 'Проект создан' })).toBeVisible()

        const draftRow = page.locator('.admin-projects-table__row', { hasText: PROJECT_TITLE_RU })
        await expect(draftRow).toHaveCount(1)
        await expect(draftRow.locator('.admin-projects-table__status')).toHaveText('Черновик')
        expect(await fetchPublicSlugs(page.request)).not.toContain(PROJECT_SLUG)

        await draftRow.getByRole('link').click()
        await expect(page).toHaveURL(/\/admin\/projects\/\d+$/)
        await expect(page.locator('#project-slug')).toHaveValue(PROJECT_SLUG)

        await page.locator('#project-title-ru').fill(PROJECT_TITLE_RU_UPDATED)
        await page.locator('#project-is-published').click()
        await expect(page.locator('.admin-form-control__switch-label')).toHaveText(
            'Опубликован на сайте'
        )

        await page.getByRole('button', { name: 'Сохранить' }).click()
        await expect(page).toHaveURL(/\/admin\/projects$/)
        await expect(page.locator('.toast-host__title', { hasText: 'Проект сохранён' })).toBeVisible()

        const publishedRow = page.locator('.admin-projects-table__row', {
            hasText: PROJECT_TITLE_RU_UPDATED
        })
        await expect(publishedRow).toHaveCount(1)
        await expect(publishedRow.locator('.admin-projects-table__status')).toHaveText('Опубликован')
        expect((await fetchAdminProject(page.request))?.isPublished).toBe(true)

        await publishedRow.getByRole('button', { name: /Удалить проект/ }).click()

        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()

        await dialog.getByRole('button', { name: 'Удалить', exact: true }).click()
        await expect(publishedRow).toHaveCount(0)
        await expect(page.locator('.toast-host__title', { hasText: 'Проект удалён' })).toBeVisible()
        expect(await fetchPublicSlugs(page.request)).not.toContain(PROJECT_SLUG)
    })
})
