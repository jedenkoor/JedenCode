import { expect, test } from '@playwright/test'

test.describe('Проекты', () => {
    test('теги фильтра идут в заданном приоритете', async ({ page }) => {
        await page.goto('/projects')

        const values = await page
            .locator('.projects-filter-tags__input')
            .evaluateAll(inputs => inputs.map(input => (input as HTMLInputElement).value))

        expect(values).toEqual([
            'Nuxt 3',
            'Nuxt 2',
            'Vue 2',
            'TypeScript',
            'JavaScript',
            'SSR',
            'SEO',
            'Webpack',
            'ModX',
            'jQuery'
        ])
    })

    test('сортировка помечает выбранный вариант для скринридеров', async ({ page }) => {
        await page.goto('/projects')

        await page.locator('.projects-filter-sort__btn').click()

        const items = page.locator('.projects-filter-sort__itembtn')
        await expect(items).toHaveCount(4)
        await expect(page.locator('.projects-filter-sort__itembtn[aria-pressed="true"]')).toHaveCount(1)

        const labels = await items.evaluateAll(nodes => nodes.map(node => node.textContent?.trim() ?? ''))
        expect(labels[0]).not.toBe(labels[1])
        expect(labels[2]).not.toBe(labels[3])

        await items.first().click()

        await expect(items.first()).toHaveAttribute('aria-pressed', 'true')
        await expect(page).toHaveURL(url => url.searchParams.get('sort') === 'year-asc')
    })

    test('показывает все карточки', async ({ page }) => {
        await page.goto('/projects')

        await expect(page.locator('.project-card')).toHaveCount(9)
    })

    test('фильтрует по стеку из query', async ({ page }) => {
        await page.goto('/projects?stack=Nuxt%203')

        await expect(page.locator('.project-card')).toHaveCount(3)
        await expect(page.locator('.projects-filter-tags__input:checked')).toHaveCount(1)
    })

    test('фильтр работает в серверном HTML без JavaScript', async ({ request }) => {
        const response = await request.get('/projects?stack=Nuxt%203')
        const html = await response.text()

        expect(response.status()).toBe(200)
        expect((html.match(/class="project-card"/g) ?? []).length).toBe(3)
    })

    test('фильтр сохраняет посторонние query-параметры', async ({ page }) => {
        await page.goto('/projects?utm_source=telegram')
        await page.locator('.projects-filter-tags__label', { hasText: 'Nuxt 3' }).click()

        await expect(page).toHaveURL(
            url => url.searchParams.get('stack') === 'Nuxt 3' && url.searchParams.get('utm_source') === 'telegram'
        )
    })

    test('API отдаёт локализованные проекты', async ({ request }) => {
        const ru = await request.get('/api/projects?locale=ru')
        const ruProjects = await ru.json()

        expect(ru.status()).toBe(200)
        expect(ruProjects).toHaveLength(9)
        expect(ruProjects[0].title).toBe('Leadgid Money')
        expect(ruProjects[0].slug).toBe('leadgid-money')

        const en = await request.get('/api/projects?locale=en')
        expect((await en.json())).toHaveLength(9)
    })

    test('API по умолчанию отдаёт английскую локаль', async ({ request }) => {
        const response = await request.get('/api/projects')

        expect(response.status()).toBe(200)
        expect((await response.json())).toHaveLength(9)
    })

    test('API отклоняет неподдерживаемую локаль', async ({ request }) => {
        const response = await request.get('/api/projects?locale=de')

        expect(response.status()).toBe(400)
    })

    test('смена языка запрашивает проекты один раз', async ({ page }) => {
        const requests: string[] = []
        page.on('request', request => {
            if (request.url().includes('/api/projects')) requests.push(request.url())
        })

        await page.goto('/projects')
        await page.waitForLoadState('networkidle')

        await page.getByRole('link', { name: /Русский/ }).click()

        await expect(page).toHaveURL(/\/ru\/projects/)
        await expect(page.locator('.project-card')).toHaveCount(9)
        await expect(page.locator('.project-card__descr').first()).toContainText('Финансовый маркетплейс')

        expect(requests).toHaveLength(1)
    })

    test('повторный заход на проекты берёт данные из кеша', async ({ page }) => {
        await page.goto('/projects')
        await page.waitForLoadState('networkidle')

        const requests: string[] = []
        page.on('request', request => {
            if (request.url().includes('/api/projects')) requests.push(request.url())
        })

        await page.locator('.site-header .site-logo').click()
        await page.waitForURL(url => url.pathname === '/')

        await page.getByRole('link', { name: 'Projects', exact: true }).click()
        await expect(page).toHaveURL(/\/projects$/)
        await expect(page.locator('.project-card')).toHaveCount(9)

        expect(requests).toHaveLength(0)
    })
})
