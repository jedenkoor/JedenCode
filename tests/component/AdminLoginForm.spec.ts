// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { AdminLoginForm, type AdminLoginState } from '@/features/admin-auth'

const mountForm = (state: AdminLoginState, modelValue = '') =>
    mountSuspended(AdminLoginForm, { props: { state, modelValue } })

describe('AdminLoginForm', () => {
    it('не показывает ошибку в спокойном состоянии', async () => {
        const wrapper = await mountForm('idle')

        expect(wrapper.find('[role="alert"]').exists()).toBe(false)
        expect(wrapper.get('button[type="submit"]').text()).toBe('Войти')
    })

    it('объясняет пустой пароль', async () => {
        const wrapper = await mountForm('emptyPassword')

        expect(wrapper.get('[role="alert"]').text()).toBe('Введите пароль.')
    })

    it('объясняет неверный пароль и помечает поле', async () => {
        const wrapper = await mountForm('invalidPassword')

        expect(wrapper.get('[role="alert"]').text()).toBe('Неверный пароль.')
        expect(wrapper.get('input').attributes('aria-invalid')).toBe('true')
        expect(wrapper.get('input').attributes('aria-describedby')).toBe('admin-login-error')
    })

    it('сообщает о лимите попыток', async () => {
        const wrapper = await mountForm('rateLimited')

        expect(wrapper.get('[role="alert"]').text()).toContain('Слишком много попыток')
    })

    it('блокирует форму во время отправки', async () => {
        const wrapper = await mountForm('sending', 'secret')

        expect(wrapper.get('button[type="submit"]').text()).toBe('Проверяем…')
        expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeDefined()
        expect(wrapper.get('input').attributes('disabled')).toBeDefined()
    })

    it('отправляет форму событием submit', async () => {
        const wrapper = await mountForm('idle', 'secret')

        await wrapper.get('form').trigger('submit')

        expect(wrapper.emitted('submit')).toHaveLength(1)
    })

    it('отдаёт введённый пароль через модель', async () => {
        const wrapper = await mountForm('idle')

        await wrapper.get('input').setValue('secret')

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['secret'])
    })
})
