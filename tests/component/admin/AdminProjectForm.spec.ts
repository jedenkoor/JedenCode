// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { SelectRoot } from 'reka-ui'
import type { ProjectInputErrors } from '@/shared/constants'
import {
    AdminProjectForm,
    type AdminProjectFormState,
    type ProjectFormValues
} from '@/features/admin-projects'

const createModel = (): ProjectFormValues => ({
    slug: '',
    type: 'corporate',
    titleEn: '',
    titleRu: '',
    descriptionEn: '',
    descriptionRu: '',
    demo: '',
    repo: '',
    image: '',
    stack: [],
    year: '2026',
    isPublished: false
})

const mountForm = (
    overrides: { errors?: ProjectInputErrors; state?: AdminProjectFormState } = {}
) =>
    mountSuspended(AdminProjectForm, {
        props: {
            modelValue: createModel(),
            errors: overrides.errors ?? {},
            state: overrides.state ?? 'ready'
        }
    })

const getLastModel = (wrapper: Awaited<ReturnType<typeof mountForm>>): ProjectFormValues =>
    wrapper.emitted('update:modelValue')?.at(-1)?.[0] as ProjectFormValues

describe('AdminProjectForm', () => {
    it('собирает все секции проекта из схемы', async () => {
        const wrapper = await mountForm()

        expect(wrapper.findAll('.admin-form__section-title').map(title => title.text())).toEqual([
            'Основное',
            'Английская версия',
            'Русская версия',
            'Ссылки и изображение',
            'Стек',
            'Публикация'
        ])
        expect(wrapper.findAll('.admin-form-field')).toHaveLength(12)
        expect(wrapper.find('#project-slug').exists()).toBe(true)
        expect(wrapper.find('#project-title-en').exists()).toBe(true)
        expect(wrapper.find('#project-description-ru').exists()).toBe(true)
        expect(wrapper.find('#project-is-published').exists()).toBe(true)
    })

    it('показывает ошибку поля из ответа API', async () => {
        const wrapper = await mountForm({ errors: { slug: 'required' } })

        expect(wrapper.get('[role="alert"]').text()).toBe('Обязательное поле')
        expect(wrapper.get('#project-slug').attributes('aria-invalid')).toBe('true')
        expect(wrapper.get('#project-slug').attributes('aria-describedby')).toBe(
            'project-slug-hint project-slug-error'
        )
    })

    it('сообщает, какое поле изменили', async () => {
        const wrapper = await mountForm()

        await wrapper.get('#project-title-ru').setValue('Новое название')

        expect(wrapper.emitted('change')?.at(-1)).toEqual(['titleRu'])
        expect(getLastModel(wrapper).titleRu).toBe('Новое название')
    })

    it('хранит год проекта строкой', async () => {
        const wrapper = await mountForm()

        await wrapper.get('#project-year').setValue('2027')

        expect(getLastModel(wrapper).year).toBe('2027')
        expect(wrapper.emitted('change')?.at(-1)).toEqual(['year'])
    })

    it('обновляет тип проекта из селекта', async () => {
        const wrapper = await mountForm()

        wrapper.findComponent(SelectRoot).vm.$emit('update:modelValue', 'landing')

        expect(getLastModel(wrapper).type).toBe('landing')
        expect(wrapper.emitted('change')?.at(-1)).toEqual(['type'])
    })

    it('добавляет технологию в стек', async () => {
        const wrapper = await mountForm()
        const input = wrapper.get('#project-stack')

        await input.setValue('Nuxt 3')
        await wrapper.get('.chips-editor__add').trigger('click')

        expect(getLastModel(wrapper).stack).toEqual(['Nuxt 3'])
        expect(wrapper.emitted('change')?.at(-1)).toEqual(['stack'])
        expect(wrapper.get('.chips-editor__text').text()).toBe('Nuxt 3')
    })

    it('переключает публикацию', async () => {
        const wrapper = await mountForm()

        await wrapper.get('#project-is-published').trigger('click')

        expect(getLastModel(wrapper).isPublished).toBe(true)
        expect(wrapper.emitted('change')?.at(-1)).toEqual(['isPublished'])
        expect(wrapper.get('.admin-form-control__switch-label').text()).toBe('Опубликован на сайте')
    })

    it('отправляет форму и отмену', async () => {
        const wrapper = await mountForm()

        await wrapper.get('form').trigger('submit')
        await wrapper.get('.admin-project-form__cancel').trigger('click')

        expect(wrapper.emitted('submit')).toHaveLength(1)
        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('блокирует форму во время сохранения', async () => {
        const wrapper = await mountForm({ state: 'saving' })

        expect(wrapper.get('.admin-project-form__submit').text()).toBe('Сохраняем…')
        expect(wrapper.get('.admin-project-form__submit').attributes('disabled')).toBeDefined()
        expect(wrapper.get('.admin-project-form__cancel').attributes('disabled')).toBeDefined()
        expect(wrapper.get('#project-slug').attributes('disabled')).toBeDefined()
    })
})
