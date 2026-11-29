// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { ModalDialog } from '@/shared/ui/modal'

/** Reka Dialog рендерит содержимое через Teleport, в тестах подменяем его на обычный узел */
const mountDialog = (open: boolean) =>
    mountSuspended(ModalDialog, {
        props: { open, title: 'Удалить проект?' },
        slots: { default: '<p class="modal-body">Текст</p>' },
        global: { stubs: { teleport: true }, renderStubDefaultSlot: true }
    })

describe('ModalDialog', () => {
    it('показывает содержимое, когда открыт', async () => {
        const wrapper = await mountDialog(true)

        expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
        expect(wrapper.get('.modal-dialog__title').text()).toBe('Удалить проект?')
        expect(wrapper.find('.modal-body').exists()).toBe(true)
    })

    it('не рендерит содержимое, когда закрыт', async () => {
        const wrapper = await mountDialog(false)

        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })

    it('сообщает о закрытии по кнопке', async () => {
        const wrapper = await mountDialog(true)

        await wrapper.get('.modal-dialog__close').trigger('click')

        expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    })
})
