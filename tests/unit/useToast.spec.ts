import { afterEach, describe, expect, it, vi } from 'vitest'
import { TOAST_TTL_MS, dismissToast, showToast, useToast } from '@/shared/ui/toast'

const { toasts } = useToast()

afterEach(() => {
    for (const toast of [...toasts.value]) dismissToast(toast.id)
    vi.useRealTimers()
})

describe('useToast', () => {
    it('добавляет сообщение с тоном по умолчанию', () => {
        showToast({ title: 'Сохранено' })

        expect(toasts.value.at(-1)).toMatchObject({ title: 'Сохранено', tone: 'success' })
    })

    it('добавляет сообщение с описанием и тоном ошибки', () => {
        showToast({ title: 'Не вышло', description: 'Попробуйте ещё раз', tone: 'error' })

        expect(toasts.value.at(-1)).toMatchObject({
            title: 'Не вышло',
            description: 'Попробуйте ещё раз',
            tone: 'error'
        })
    })

    it('закрывает сообщение вручную', () => {
        const id = showToast({ title: 'Сохранено' })

        dismissToast(id)

        expect(toasts.value.find(toast => toast.id === id)).toBeUndefined()
    })

    it('убирает сообщение само через TTL', () => {
        vi.useFakeTimers()
        const id = showToast({ title: 'Сохранено' })

        vi.advanceTimersByTime(TOAST_TTL_MS + 1)

        expect(toasts.value.find(toast => toast.id === id)).toBeUndefined()
    })

    it('не трогает остальные сообщения при закрытии одного', () => {
        const first = showToast({ title: 'Первое' })
        const second = showToast({ title: 'Второе' })

        dismissToast(first)

        expect(toasts.value.map(toast => toast.id)).toEqual([second])
    })
})
