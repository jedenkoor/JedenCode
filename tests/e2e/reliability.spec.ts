import type { APIRequestContext, Page } from '@playwright/test'
import { expect, test } from './fixtures'
import { TEST_ADMIN_PASSWORD } from '../helpers/adminCredentials'

const PROJECT_SLUG = 'e2e-double-submit'

type AdminProject = {
    id: number
    slug: string
}

const login = async (page: Page): Promise<void> => {
    const response = await page.request.post('/api/admin/login', {
        data: { password: TEST_ADMIN_PASSWORD }
    })

    expect(response.status()).toBe(200)

    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: 'Панель управления' })).toBeVisible()
}

const removeProject = async (request: APIRequestContext): Promise<void> => {
    const response = await request.get('/api/admin/projects')

    if (response.status() !== 200) return

    const projects = (await response.json()) as AdminProject[]

    for (const project of projects.filter(item => item.slug === PROJECT_SLUG)) {
        await request.delete(`/api/admin/projects/${project.id}`)
    }
}

const fillProjectForm = async (page: Page): Promise<void> => {
    await page.locator('#project-slug').fill(PROJECT_SLUG)
    await page.locator('#project-title-en').fill('Double submit project')
    await page.locator('#project-title-ru').fill('Проект двойного сохранения')
    await page.locator('#project-description-en').fill('Temporary project for double submit check')
    await page.locator('#project-description-ru').fill('Временный проект для проверки двойного сохранения')
    await page.locator('#project-demo').fill('https://example.com/')
    await page.locator('#project-image').fill('/images/projects/example.svg')

    await page.locator('#project-type').click()
    await page.getByRole('option', { name: 'Корпоративный сайт' }).click()

    await page.locator('#project-stack').fill('Nuxt 3')
    await page.locator('#project-stack').press('Enter')
}

test.describe('Надёжность', () => {
    test('публичные проекты: 5xx показывает ошибку и повтор', async ({ page }) => {
        test.info().annotations.push({ type: 'allow-http-5xx' })

        await page.goto('/')
        await page.route('**/api/projects**', route =>
            route.fulfill({ status: 500, contentType: 'application/json', body: '{}' })
        )

        await page.getByRole('link', { name: 'Projects', exact: true }).click()

        await expect(page.locator('.error-message')).toBeVisible()
        await expect(page.getByRole('button', { name: /Повторить|Try again/ })).toBeVisible()

        await page.unroute('**/api/projects**')
        await page.getByRole('button', { name: /Повторить|Try again/ }).click()

        await expect(page.locator('.project-card').first()).toBeVisible()
    })

    test('публичный профиль: 5xx показывает ошибку и повтор', async ({ page }) => {
        test.info().annotations.push({ type: 'allow-http-5xx' })

        await page.goto('/projects')
        await page.route('**/api/profile**', route =>
            route.fulfill({ status: 500, contentType: 'application/json', body: '{}' })
        )

        await page.locator('.site-header .site-logo').click()

        await expect(page.locator('.error-message')).toBeVisible()
        await expect(page.getByRole('button', { name: /Повторить|Try again/ })).toBeVisible()

        await page.unroute('**/api/profile**')
        await page.getByRole('button', { name: /Повторить|Try again/ }).click()

        await expect(page.locator('.profile-overview__name')).toBeVisible()
    })

    test('админский профиль: 5xx показывает ошибку и повтор', async ({ page }) => {
        test.info().annotations.push({ type: 'allow-http-5xx' })

        await login(page)
        await page.route('**/api/admin/profile', route =>
            route.fulfill({ status: 500, contentType: 'application/json', body: '{}' })
        )

        await page.goto('/admin/profile')

        await expect(page.getByRole('alert')).toContainText('Не удалось загрузить профиль')
        await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible()

        await page.unroute('**/api/admin/profile')
        await page.getByRole('button', { name: 'Повторить' }).click()

        await expect(page.locator('#profile-full-name')).toBeVisible()
    })

    test('админские проекты: 5xx показывает ошибку и повтор', async ({ page }) => {
        test.info().annotations.push({ type: 'allow-http-5xx' })

        await login(page)
        await page.route('**/api/admin/projects', route =>
            route.fulfill({ status: 500, contentType: 'application/json', body: '{}' })
        )

        await page.goto('/admin/projects')

        await expect(page.getByRole('alert')).toContainText('Не удалось загрузить проекты')
        await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible()

        await page.unroute('**/api/admin/projects')
        await page.getByRole('button', { name: 'Повторить' }).click()

        await expect(page.locator('.admin-projects-table__row').first()).toBeVisible()
    })

    test('форма проекта: 5xx показывает ошибку и повтор', async ({ page }) => {
        test.info().annotations.push({ type: 'allow-http-5xx' })

        await login(page)

        const projectsResponse = await page.request.get('/api/admin/projects')
        const projects = (await projectsResponse.json()) as AdminProject[]
        const projectId = projects[0]?.id

        if (!projectId) throw new Error('в базе нет проекта для проверки формы')

        await page.route(`**/api/admin/projects/${projectId}`, route =>
            route.fulfill({ status: 500, contentType: 'application/json', body: '{}' })
        )

        await page.goto(`/admin/projects/${projectId}`)

        await expect(page.getByRole('alert')).toContainText('Не удалось загрузить проект')
        await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible()

        await page.unroute(`**/api/admin/projects/${projectId}`)
        await page.getByRole('button', { name: 'Повторить' }).click()

        await expect(page.locator('#project-slug')).toBeVisible()
    })

    test('двойной клик по сохранению проекта отправляет один запрос', async ({ page }) => {
        await login(page)
        await page.goto('/admin/projects/new')
        await page.locator('#project-slug').waitFor()
        await fillProjectForm(page)

        let postCount = 0

        await page.route('**/api/admin/projects', async route => {
            if (route.request().method() === 'POST') {
                postCount += 1
                await new Promise(resolve => setTimeout(resolve, 300))
            }

            await route.continue()
        })

        try {
            await page.locator('.admin-project-form__submit').evaluate(button => {
                const submit = button as HTMLButtonElement

                submit.click()
                submit.click()
            })

            await expect(page).toHaveURL(/\/admin\/projects$/)
            expect(postCount).toBe(1)
        } finally {
            await removeProject(page.request)
        }
    })

    test('истёкшая сессия возвращает на вход', async ({ page }) => {
        await login(page)
        await page.goto('/admin/profile')
        await page.locator('#profile-full-name').waitFor()

        await page.context().clearCookies()
        await page.reload()

        await expect(page).toHaveURL(/\/admin\/login$/)
    })

    test('пустой список проектов показывает понятное состояние', async ({ page }) => {
        await login(page)
        await page.route('**/api/admin/projects', route =>
            route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
        )

        await page.goto('/admin/projects')

        await expect(page.getByText('Проектов пока нет.')).toBeVisible()
    })

    test('битая картинка не ломает список проектов', async ({ page }) => {
        await page.route('**/images/projects/*', route =>
            route.fulfill({ status: 404, contentType: 'image/svg+xml', body: '' })
        )

        await page.goto('/projects')

        await expect(page.locator('.project-card').first()).toBeVisible()
    })

    test('длинный текст проекта не даёт горизонтального переполнения на 375px', async ({
        page
    }) => {
        await page.setViewportSize({ width: 375, height: 800 })
        await page.goto('/')

        const longProject = {
            slug: 'long-project',
            title: 'Очень длинный проект '.repeat(10),
            description: 'Длинное описание проекта '.repeat(30),
            demo: 'https://example.com/',
            image: '/images/projects/example.svg',
            stack: ['Nuxt 3'],
            type: 'corporate',
            year: 2024
        }

        await page.route('**/api/projects**', route =>
            route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify([longProject])
            })
        )

        await page.getByRole('link', { name: 'Projects', exact: true }).click()
        await expect(page.locator('.project-card')).toHaveCount(1)

        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )

        expect(overflow).toBeLessThanOrEqual(1)
    })
})
