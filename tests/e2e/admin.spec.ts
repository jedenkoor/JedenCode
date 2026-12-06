import { expect, test } from '@playwright/test'
import { TEST_ADMIN_PASSWORD } from '../helpers/adminCredentials'

test.describe('Админка', () => {
    test('без входа открывает форму вместо панели', async ({ page }) => {
        await page.goto('/admin')

        await expect(page).toHaveURL(/\/admin\/login$/)
        await expect(page.getByRole('heading', { name: 'Вход в админку' })).toBeVisible()
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
    })

    test('неверный пароль показывает ошибку', async ({ page }) => {
        await page.goto('/admin/login')

        await page.getByLabel('Пароль').fill('wrong-password')
        await page.getByRole('button', { name: 'Войти' }).click()

        await expect(page.getByRole('alert')).toHaveText('Неверный пароль.')
        await expect(page).toHaveURL(/\/admin\/login$/)
    })

    test('верный пароль открывает панель, выход возвращает форму', async ({ page }) => {
        await page.goto('/admin/login')

        await page.getByLabel('Пароль').fill(TEST_ADMIN_PASSWORD)
        await page.getByRole('button', { name: 'Войти' }).click()

        await expect(page).toHaveURL(/\/admin$/)
        await expect(page.getByRole('heading', { name: 'Панель управления' })).toBeVisible()

        await page.getByRole('button', { name: 'Выйти' }).click()

        await expect(page).toHaveURL(/\/admin\/login$/)

        await page.goto('/admin')
        await expect(page).toHaveURL(/\/admin\/login$/)
    })

    test('API без входа закрыт', async ({ request }) => {
        expect((await request.get('/api/admin/projects')).status()).toBe(401)
        expect((await request.get('/api/admin/projects/1')).status()).toBe(401)
        expect((await request.get('/api/admin/profile')).status()).toBe(401)
        expect(await (await request.get('/api/admin/session')).json()).toEqual({ isAdmin: false })
    })

    test('изменение данных без входа закрыто', async ({ request }) => {
        expect((await request.post('/api/admin/projects', { data: {} })).status()).toBe(401)
        expect((await request.put('/api/admin/projects/1', { data: {} })).status()).toBe(401)
        expect((await request.delete('/api/admin/projects/1')).status()).toBe(401)
        expect((await request.put('/api/admin/profile', { data: {} })).status()).toBe(401)
    })
})
