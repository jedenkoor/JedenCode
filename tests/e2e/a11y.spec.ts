import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'
import { TEST_ADMIN_PASSWORD } from '../helpers/adminCredentials'

const PAGES = [
    { name: 'главная EN', path: '/' },
    { name: 'главная RU', path: '/ru' },
    { name: 'проекты EN', path: '/projects' },
    { name: 'проекты RU', path: '/ru/projects' },
    { name: 'вход в админку', path: '/admin/login' }
]

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const getSeriousViolations = async (page: Page) => {
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()

    return results.violations.filter(
        violation => violation.impact === 'serious' || violation.impact === 'critical'
    )
}

const formatViolations = (violations: Awaited<ReturnType<typeof getSeriousViolations>>): string =>
    violations
        .map(
            violation =>
                `${violation.id} (${violation.impact}): ${violation.nodes
                    .map(node => node.target.join(' '))
                    .join(', ')}`
        )
        .join('\n')

for (const { name, path } of PAGES) {
    test(`${name}: нет serious/critical нарушений WCAG 2.2 AA`, async ({ page }) => {
        await page.goto(path)

        const violations = await getSeriousViolations(page)

        expect(violations, formatViolations(violations)).toHaveLength(0)
    })
}

test('страница 404: нет serious/critical нарушений WCAG 2.2 AA', async ({ page }) => {
    await page.goto('/ru/unknown-page')

    const violations = await getSeriousViolations(page)

    expect(violations, formatViolations(violations)).toHaveLength(0)
})

test('админские страницы: нет serious/critical нарушений WCAG 2.2 AA', async ({ page }) => {
    const response = await page.request.post('/api/admin/login', {
        data: { password: TEST_ADMIN_PASSWORD }
    })

    expect(response.status()).toBe(200)

    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: 'Панель управления' })).toBeVisible()

    const pages = [
        { path: '/admin', ready: 'h1' },
        { path: '/admin/projects', ready: '.admin-projects-table' },
        { path: '/admin/projects/new', ready: '#project-slug' },
        { path: '/admin/profile', ready: '#profile-full-name' }
    ]

    for (const { path, ready } of pages) {
        await page.goto(path)
        await page.locator(ready).waitFor()

        const violations = await getSeriousViolations(page)

        expect(violations, `${path}\n${formatViolations(violations)}`).toHaveLength(0)
    }
})
