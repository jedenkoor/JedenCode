// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { nextTick, type Component } from 'vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { SelectRoot } from 'reka-ui'
import type { FormFieldErrors } from '@/shared/constants'
import { AdminForm, type FormSchema } from '@/shared/ui/admin-form'

type TestLink = {
    url: string
}

type TestExperience = {
    company: string
    role: string
    links: TestLink[]
}

type TestForm = {
    name: string
    kind: string
    years: number
    enabled: boolean
    tags: string[]
    experience: TestExperience[]
}

const SCHEMA: FormSchema<TestForm> = [
    {
        title: 'Основное',
        fields: [
            { kind: 'text', name: 'name', label: 'Имя', hint: 'Подсказка' },
            {
                kind: 'select',
                name: 'kind',
                label: 'Тип',
                options: [
                    { value: 'one', label: 'Один' },
                    { value: 'two', label: 'Два' }
                ]
            },
            {
                kind: 'switch',
                name: 'enabled',
                label: 'Публикация',
                onLabel: 'Включено',
                offLabel: 'Выключено'
            },
            { kind: 'number', name: 'years', label: 'Лет', valueMode: 'number' },
            { kind: 'chips', name: 'tags', label: 'Теги' },
            {
                kind: 'repeatable',
                name: 'experience',
                label: 'Опыт',
                itemLabel: 'Место',
                addLabel: 'Добавить место',
                removeLabel: 'Удалить место',
                fields: [
                    { kind: 'text', name: 'company', label: 'Компания' },
                    { kind: 'text', name: 'role', label: 'Роль', wide: true },
                    {
                        kind: 'repeatable',
                        name: 'links',
                        label: 'Ссылки',
                        itemLabel: 'Ссылка',
                        addLabel: 'Добавить ссылку',
                        fields: [{ kind: 'url', name: 'url', label: 'Адрес' }],
                        createItem: () => ({ url: '' })
                    }
                ],
                createItem: () => ({ company: '', role: '', links: [] })
            }
        ]
    }
]

const createModel = (): TestForm => ({
    name: '',
    kind: 'one',
    years: 0,
    enabled: false,
    tags: [],
    experience: []
})

const mountForm = (overrides: { errors?: FormFieldErrors; disabled?: boolean } = {}) =>
    // VTU не выводит generic-пропсы SFC, поэтому компонент передаётся как Component
    mountSuspended(AdminForm as Component, {
        props: {
            modelValue: createModel(),
            schema: SCHEMA,
            idPrefix: 'test',
            errors: overrides.errors,
            disabled: overrides.disabled
        }
    })

const getLastModel = (wrapper: Awaited<ReturnType<typeof mountForm>>): TestForm =>
    wrapper.emitted('update:modelValue')?.at(-1)?.[0] as TestForm

describe('AdminForm', () => {
    it('собирает поля из схемы и показывает ошибку', async () => {
        const wrapper = await mountForm({ errors: { name: 'required' } })

        expect(wrapper.findAll('.admin-form__section-title').map(title => title.text())).toEqual([
            'Основное'
        ])
        expect(wrapper.findAll('.admin-form-field')).toHaveLength(6)
        expect(wrapper.get('#test-name').attributes('aria-describedby')).toBe(
            'test-name-hint test-name-error'
        )
        expect(wrapper.get('[role="alert"]').text()).toBe('Обязательное поле')
        expect(wrapper.get('#test-name').attributes('aria-invalid')).toBe('true')
    })

    it('обновляет текст и число', async () => {
        const wrapper = await mountForm()

        await wrapper.get('#test-name').setValue('Новое имя')
        await wrapper.get('#test-years').setValue('12')

        expect(getLastModel(wrapper).name).toBe('Новое имя')
        expect(getLastModel(wrapper).years).toBe(12)
    })

    it('обновляет селект и переключатель', async () => {
        const wrapper = await mountForm()

        wrapper.findComponent(SelectRoot).vm.$emit('update:modelValue', 'two')
        await nextTick()

        expect(getLastModel(wrapper).kind).toBe('two')

        await wrapper.get('[role="switch"]').trigger('click')

        expect(getLastModel(wrapper).enabled).toBe(true)
        expect(wrapper.get('.admin-form-control__switch-label').text()).toBe('Включено')
    })

    it('добавляет, не дублирует и удаляет чипсы', async () => {
        const wrapper = await mountForm()
        const input = wrapper.get('#test-tags')

        await input.setValue('Vue')
        await wrapper.get('.chips-editor__add').trigger('click')

        expect(getLastModel(wrapper).tags).toEqual(['Vue'])
        expect(wrapper.findAll('.chips-editor__item')).toHaveLength(1)

        await input.setValue('Vue')
        await wrapper.get('.chips-editor__add').trigger('click')

        expect(wrapper.findAll('.chips-editor__item')).toHaveLength(1)
        expect(wrapper.emitted('update:modelValue')).toHaveLength(1)

        await wrapper.get('[aria-label="Убрать Vue"]').trigger('click')

        expect(getLastModel(wrapper).tags).toEqual([])
    })

    it('добавляет, переставляет и удаляет повторяемую группу', async () => {
        const wrapper = await mountForm()

        const findAddExperience = () => {
            const button = wrapper
                .findAll('.admin-form-repeatable__add')
                .find(item => item.text() === 'Добавить место')

            if (!button) throw new Error('кнопка добавления опыта не найдена')

            return button
        }

        await findAddExperience().trigger('click')
        await findAddExperience().trigger('click')

        await wrapper.get('#test-experience-0-company').setValue('First')
        await wrapper.get('#test-experience-1-company').setValue('Second')

        const items = wrapper.findAll('.admin-form-repeatable__item')

        expect(items[0]!.get('[aria-label="Поднять Место 1"]').attributes('disabled')).toBeDefined()
        expect(items[1]!.get('[aria-label="Опустить Место 2"]').attributes('disabled')).toBeDefined()

        await items[0]!.get('[aria-label="Опустить Место 1"]').trigger('click')

        expect(getLastModel(wrapper).experience.map(item => item.company)).toEqual([
            'Second',
            'First'
        ])
        expect(
            (wrapper.get('#test-experience-0-company').element as HTMLInputElement).value
        ).toBe('Second')

        await wrapper.get('.admin-form-repeatable__remove').trigger('click')
        expect(getLastModel(wrapper).experience).toHaveLength(1)
    })

    it('поддерживает вложенную группу, путь ошибки и disabled', async () => {
        const wrapper = await mountForm()

        await wrapper.get('.admin-form-repeatable__add').trigger('click')

        const addLinkButton = wrapper
            .findAll('.admin-form-repeatable__add')
            .find(button => button.text() === 'Добавить ссылку')

        await addLinkButton!.trigger('click')

        expect(getLastModel(wrapper).experience[0]?.links).toEqual([{ url: '' }])
        await wrapper.get('#test-experience-0-links-0-url').setValue('https://example.com')
        expect(getLastModel(wrapper).experience[0]?.links[0]?.url).toBe('https://example.com')

        const withError = await mountForm({ errors: { 'experience.0.company': 'required' } })
        await withError.get('.admin-form-repeatable__add').trigger('click')

        expect(withError.get('#test-experience-0-company').attributes('aria-invalid')).toBe('true')
        expect(withError.get('#test-experience-0-company-error').text()).toBe(
            'Обязательное поле'
        )

        const disabled = await mountForm({ disabled: true })

        expect(disabled.get('#test-name').attributes('disabled')).toBeDefined()
        expect(disabled.get('[role="switch"]').attributes('disabled')).toBeDefined()
        expect(disabled.get('.chips-editor__add').attributes('disabled')).toBeDefined()
        expect(disabled.get('.admin-form-repeatable__add').attributes('disabled')).toBeDefined()
    })
})
