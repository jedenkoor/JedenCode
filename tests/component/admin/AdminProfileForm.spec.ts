// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { ProfileAdmin } from '@/entities/profile'
import type { FormFieldErrors } from '@/shared/constants'
import { AdminProfileForm, type AdminProfileState } from '@/features/admin-profile'

const createProfile = (): ProfileAdmin => ({
    fullName: 'Daniil Kuzmin',
    titleEn: 'Frontend developer',
    titleRu: 'Фронтенд-разработчик',
    headlineEn: 'Vue and Nuxt',
    headlineRu: 'Vue и Nuxt',
    summaryEn: 'Frontend developer with 7+ years of experience.',
    summaryRu: 'Фронтенд-разработчик с опытом более 7 лет.',
    locationEn: 'Remote',
    locationRu: 'Удалённо',
    experienceYears: 7,
    cvUrlEn: '/cv/en.pdf',
    cvUrlRu: '/cv/ru.pdf',
    contacts: [
        {
            kind: 'email',
            label: 'Email',
            href: 'mailto:user@example.com',
            isExternal: false
        }
    ],
    experience: [
        {
            company: 'Elisoft',
            descriptorEn: '',
            descriptorRu: '',
            role: 'Frontend Developer',
            periodEn: '2026 — present',
            periodRu: '2026 — настоящее время',
            isPublished: true,
            links: [{ label: 'site', href: 'https://example.com/' }],
            achievements: [{ textEn: 'Built an app', textRu: 'Сделал приложение' }]
        }
    ],
    education: [
        {
            degreeEn: 'Bachelor',
            degreeRu: 'Бакалавр',
            institutionEn: 'LETI',
            institutionRu: 'ЛЭТИ',
            periodEn: '2014 — 2020',
            periodRu: '2014 — 2020'
        }
    ],
    languages: [
        {
            languageEn: 'Russian',
            languageRu: 'Русский',
            levelEn: 'native',
            levelRu: 'родной'
        }
    ],
    skillGroups: [
        {
            titleEn: 'Frontend',
            titleRu: 'Frontend',
            skills: [{ textEn: 'Vue', textRu: 'Vue' }]
        }
    ]
})

const mountForm = (
    overrides: {
        errors?: FormFieldErrors
        state?: AdminProfileState
        modelValue?: ProfileAdmin
    } = {}
) =>
    mountSuspended(AdminProfileForm, {
        props: {
            modelValue: overrides.modelValue ?? createProfile(),
            errors: overrides.errors ?? {},
            state: overrides.state ?? 'ready'
        }
    })

const getTabs = (wrapper: Awaited<ReturnType<typeof mountForm>>) =>
    wrapper.findAll('[role="tab"]')

const getActivePanel = (wrapper: Awaited<ReturnType<typeof mountForm>>) => {
    const panel = wrapper
        .findAll('[role="tabpanel"]')
        .find(item => item.attributes('hidden') === undefined)

    if (!panel) throw new Error('активная вкладка не найдена')

    return panel
}

const clickTab = async (wrapper: Awaited<ReturnType<typeof mountForm>>, index: number) => {
    await getTabs(wrapper)[index]!.trigger('mousedown', { button: 0, ctrlKey: false })
    await nextTick()
}

describe('AdminProfileForm', () => {
    it('показывает все разделы профиля', async () => {
        const wrapper = await mountForm()

        expect(getTabs(wrapper).map(tab => tab.text().trim())).toEqual([
            'Основное',
            'Контакты',
            'Опыт',
            'Образование',
            'Языки',
            'Навыки'
        ])
        expect(wrapper.get('#profile-full-name').element).toHaveProperty('value', 'Daniil Kuzmin')
        expect(wrapper.get('#profile-experience-years').element).toHaveProperty('value', '7')
    })

    it('раскрывает вкладки с контактами и опытом', async () => {
        const wrapper = await mountForm()

        await clickTab(wrapper, 1)

        expect(wrapper.get('#profile-contacts-0-kind').text()).toContain('Email')
        expect(getActivePanel(wrapper).findAll('.admin-form-field.m-wide')).toHaveLength(1)

        await clickTab(wrapper, 2)

        expect(wrapper.get('#profile-experience-0-company').element).toHaveProperty(
            'value',
            'Elisoft'
        )
        expect(wrapper.find('#profile-experience-0-is-published').exists()).toBe(false)
        expect(wrapper.find('#profile-experience-0-links-0-label').exists()).toBe(true)
        expect(wrapper.find('#profile-experience-0-achievements-0-text-en').exists()).toBe(true)
        expect(wrapper.get('[aria-label="Поднять Место работы 1"]').attributes('disabled')).toBeDefined()
        expect(wrapper.get('[aria-label="Опустить Место работы 1"]').attributes('disabled')).toBeDefined()
    })

    it('раскрывает вкладки образования, языков и навыков', async () => {
        const wrapper = await mountForm()

        await clickTab(wrapper, 3)
        expect(wrapper.get('#profile-education-0-degree-en').element).toHaveProperty(
            'value',
            'Bachelor'
        )

        await clickTab(wrapper, 4)
        expect(wrapper.get('#profile-languages-0-language-en').element).toHaveProperty(
            'value',
            'Russian'
        )

        await clickTab(wrapper, 5)
        expect(wrapper.get('#profile-skill-groups-0-title-en').element).toHaveProperty(
            'value',
            'Frontend'
        )
        expect(wrapper.get('#profile-skill-groups-0-skills-0-text-en').element).toHaveProperty(
            'value',
            'Vue'
        )
        expect(getActivePanel(wrapper).findAll('.admin-form-field.m-wide').length).toBeGreaterThanOrEqual(2)
    })

    it('показывает ошибку поля и счётчик на вкладке', async () => {
        const wrapper = await mountForm({
            state: 'saving',
            errors: { 'experience.0.company': 'required' }
        })

        expect(wrapper.get('.admin-profile-form__tab-badge').text()).toBe('1')

        await wrapper.setProps({ state: 'ready' })
        await nextTick()

        expect(getTabs(wrapper)[2]!.attributes('data-state')).toBe('active')
        expect(wrapper.get('#profile-experience-0-company').attributes('aria-invalid')).toBe('true')
        expect(wrapper.get('#profile-experience-0-company-error').text()).toBe(
            'Обязательное поле'
        )
    })

    it('показывает ошибку главного раздела', async () => {
        const wrapper = await mountForm({ errors: { fullName: 'required' } })

        expect(wrapper.get('[role="alert"]').text()).toBe('Обязательное поле')
        expect(wrapper.get('#profile-full-name').attributes('aria-invalid')).toBe('true')
    })

    it('сообщает об изменении поля', async () => {
        const wrapper = await mountForm()

        await wrapper.get('#profile-full-name').setValue('Новое имя')

        expect(wrapper.emitted('change')?.at(-1)).toEqual(['fullName'])
    })

    it('отправляет сохранение и возврат', async () => {
        const wrapper = await mountForm()

        await wrapper.get('form').trigger('submit')
        await wrapper.get('.admin-profile-form__cancel').trigger('click')

        expect(wrapper.emitted('save')).toHaveLength(1)
        expect(wrapper.emitted('cancel')).toHaveLength(1)
    })

    it('блокирует форму во время сохранения', async () => {
        const wrapper = await mountForm({ state: 'saving' })

        expect(wrapper.get('.admin-profile-form__submit').text()).toBe('Сохраняем…')
        expect(wrapper.get('.admin-profile-form__submit').attributes('disabled')).toBeDefined()
        expect(wrapper.get('.admin-profile-form__cancel').attributes('disabled')).toBeDefined()
        expect(wrapper.get('#profile-full-name').attributes('disabled')).toBeDefined()
    })
})
