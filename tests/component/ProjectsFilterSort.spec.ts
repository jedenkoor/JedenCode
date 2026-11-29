// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ProjectsFilterSort from '@/features/projects-filter/ui/ProjectsFilter/ProjectsFilterSort.vue'

describe('ProjectsFilterSort', () => {
    it('помечает выбранную сортировку через aria-pressed', async () => {
        const wrapper = await mountSuspended(ProjectsFilterSort, {
            props: { modelValue: 'year-desc' }
        })
        const buttons = wrapper.findAll('.projects-filter-sort__itembtn')

        expect(buttons).toHaveLength(4)
        expect(buttons.map(button => button.attributes('aria-pressed'))).toEqual([
            'false',
            'true',
            'false',
            'false'
        ])
    })

    it('даёт вариантам различающиеся подписи', async () => {
        const wrapper = await mountSuspended(ProjectsFilterSort, {
            props: { modelValue: 'year-desc' }
        })
        const labels = wrapper
            .findAll('.projects-filter-sort__itembtn')
            .map(button => button.text().trim())

        expect(labels[0]).not.toBe(labels[1])
        expect(labels[2]).not.toBe(labels[3])
        expect(labels.every(label => label.length > 0)).toBe(true)
    })

    it('сообщает о смене сортировки', async () => {
        const wrapper = await mountSuspended(ProjectsFilterSort, {
            props: { modelValue: 'year-desc' }
        })

        await wrapper.findAll('.projects-filter-sort__itembtn')[0]!.trigger('click')

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['year-asc'])
    })
})
