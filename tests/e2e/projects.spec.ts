import { expect, test, type APIRequestContext } from '@playwright/test'
import { sortStacks } from '@/features/projects-filter/@x/tests'

type ApiProject = {
    slug: string
    title: string
    description: string
    demo: string
    repo?: string
    image: string
    stack: string[]
    type: string
    year: number
}

const collator = new Intl.Collator('en', { sensitivity: 'base' })

const fetchProjects = async (request: APIRequestContext, locale: 'en' | 'ru'): Promise<ApiProject[]> => {
    const response = await request.get(`/api/projects?locale=${locale}`)

    expect(response.status()).toBe(200)

    return (await response.json()) as ApiProject[]
}

/** Тег из данных API: тесты не должны зависеть от состава сидов. */
const pickStack = (projects: ApiProject[]): string => {
    const project = projects.find(item => item.stack.length > 0)

    if (!project) throw new Error('API вернул проекты без стека')

    return project.stack[0]!
}

test.describe('Проекты', () => {
    test('теги фильтра идут в заданном приоритете', async ({ page, request }) => {
        const projects = await fetchProjects(request, 'en')
        const expected = sortStacks(
            [...new Set(projects.flatMap(project => project.stack))],
            collator
        )

        await page.goto('/projects')

        const values = await page
            .locator('.projects-filter-tags__input')
            .evaluateAll(inputs => inputs.map(input => (input as HTMLInputElement).value))

        expect(values).toEqual(expected)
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

    test('показывает все карточки', async ({ page, request }) => {
        const projects = await fetchProjects(request, 'en')

        await page.goto('/projects')

        await expect(page.locator('.project-card')).toHaveCount(projects.length)
    })

    test('фильтрует по стеку из query', async ({ page, request }) => {
        const projects = await fetchProjects(request, 'en')
        const stack = pickStack(projects)
        const expectedCount = projects.filter(project => project.stack.includes(stack)).length

        await page.goto(`/projects?stack=${encodeURIComponent(stack)}`)

        await expect(page.locator('.project-card')).toHaveCount(expectedCount)
        await expect(page.locator('.projects-filter-tags__input:checked')).toHaveCount(1)
    })

    test('фильтр работает в серверном HTML без JavaScript', async ({ request }) => {
        const projects = await fetchProjects(request, 'en')
        const stack = pickStack(projects)
        const expectedCount = projects.filter(project => project.stack.includes(stack)).length

        const response = await request.get(`/projects?stack=${encodeURIComponent(stack)}`)
        const html = await response.text()

        expect(response.status()).toBe(200)
        expect((html.match(/class="project-card"/g) ?? []).length).toBe(expectedCount)
    })

    test('фильтр сохраняет посторонние query-параметры', async ({ page }) => {
        await page.goto('/projects?utm_source=telegram')

        const label = page.locator('.projects-filter-tags__label').first()
        const stack = (await label.textContent())?.trim() ?? ''

        await label.click()

        await expect(page).toHaveURL(
            url => url.searchParams.get('stack') === stack && url.searchParams.get('utm_source') === 'telegram'
        )
    })

    test('API отдаёт локализованные проекты', async ({ request }) => {
        const ru = await fetchProjects(request, 'ru')
        const en = await fetchProjects(request, 'en')

        expect(ru.length).toBeGreaterThan(0)
        expect(ru.map(project => project.slug)).toEqual(en.map(project => project.slug))

        for (const project of ru) {
            expect(project.slug).toBeTruthy()
            expect(project.title).toBeTruthy()
            expect(project.description).toBeTruthy()
            expect(project.demo).toMatch(/^https?:\/\//)
            expect(Array.isArray(project.stack)).toBe(true)
            expect(typeof project.year).toBe('number')
        }

        const localized = ru.filter((project, index) => project.description !== en[index]?.description)

        expect(localized.length).toBeGreaterThan(0)
    })

    test('API по умолчанию отдаёт английскую локаль', async ({ request }) => {
        const response = await request.get('/api/projects')
        const defaultProjects = (await response.json()) as ApiProject[]
        const en = await fetchProjects(request, 'en')

        expect(response.status()).toBe(200)
        expect(defaultProjects.map(project => project.slug)).toEqual(en.map(project => project.slug))
    })

    test('API отклоняет неподдерживаемую локаль', async ({ request }) => {
        const response = await request.get('/api/projects?locale=de')

        expect(response.status()).toBe(400)
    })

    test('смена языка запрашивает проекты один раз', async ({ page, request }) => {
        const ru = await fetchProjects(request, 'ru')
        const requests: string[] = []

        page.on('request', pageRequest => {
            if (pageRequest.url().includes('/api/projects')) requests.push(pageRequest.url())
        })

        await page.goto('/projects')
        await page.waitForLoadState('networkidle')

        await page.getByRole('link', { name: /Русский/ }).click()

        await expect(page).toHaveURL(/\/ru\/projects/)
        await expect(page.locator('.project-card')).toHaveCount(ru.length)

        expect(requests).toHaveLength(1)
    })

    test('повторный заход на проекты берёт данные из кеша', async ({ page, request }) => {
        const projects = await fetchProjects(request, 'en')

        await page.goto('/projects')
        await page.waitForLoadState('networkidle')

        const requests: string[] = []

        page.on('request', pageRequest => {
            if (pageRequest.url().includes('/api/projects')) requests.push(pageRequest.url())
        })

        await page.locator('.site-header .site-logo').click()
        await page.waitForURL(url => url.pathname === '/')

        await page.getByRole('link', { name: 'Projects', exact: true }).click()
        await expect(page).toHaveURL(/\/projects$/)
        await expect(page.locator('.project-card')).toHaveCount(projects.length)

        expect(requests).toHaveLength(0)
    })
})
