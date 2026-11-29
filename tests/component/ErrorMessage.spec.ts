// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { ErrorMessage } from '@/shared/ui/error-message'

describe('ErrorMessage', () => {
    it('показывает переданный текст ошибки', async () => {
        const wrapper = await mountSuspended(ErrorMessage, {
            props: { text: 'Не удалось загрузить профиль.' }
        })

        expect(wrapper.find('.error-message').text()).toBe('Не удалось загрузить профиль.')
    })

    it('объявляет ошибку скринридеру', async () => {
        const wrapper = await mountSuspended(ErrorMessage, {
            props: { text: 'Не удалось загрузить проекты.' }
        })

        expect(wrapper.find('.error-message').attributes('role')).toBe('alert')
    })
})
