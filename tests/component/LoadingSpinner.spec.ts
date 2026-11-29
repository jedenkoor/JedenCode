// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { LoadingSpinner } from '@/shared/ui/loading-spinner'

describe('LoadingSpinner', () => {
    it('объявляет состояние загрузки для скринридеров', async () => {
        const wrapper = await mountSuspended(LoadingSpinner, {
            props: { text: 'Загружаем проекты…' }
        })
        const root = wrapper.find('.loading-spinner')

        expect(root.attributes('role')).toBe('status')
        expect(root.attributes('aria-live')).toBe('polite')
        expect(root.find('.visually-hidden').text()).toBe('Загружаем проекты…')
    })

    it('скрывает иконку от скринридеров', async () => {
        const wrapper = await mountSuspended(LoadingSpinner, { props: { text: 'Загрузка' } })

        expect(wrapper.find('.loading-spinner__icon').attributes('aria-hidden')).toBe('true')
    })
})
