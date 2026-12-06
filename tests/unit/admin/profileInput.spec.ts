import { describe, expect, it } from 'vitest'
import type { ProfileAdmin, ProfileContactKind } from '@/entities/profile/@x/server'
import { parseProfileInput } from '../../../server/utils/admin/profileInput'

const createProfile = (): ProfileAdmin => ({
    fullName: '  Daniil Kuzmin  ',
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
    cvUrlRu: 'https://example.com/cv/ru.pdf',
    contacts: [
        {
            kind: 'email',
            label: 'Email',
            href: 'mailto:a@b.c',
            isExternal: false
        }
    ],
    experience: [
        {
            company: 'Elisoft',
            descriptorEn: 'Software development',
            descriptorRu: 'Разработка ПО',
            role: 'Frontend Developer',
            periodEn: '08/2026 — present',
            periodRu: '08/2026 — настоящее время',
            isPublished: true,
            links: [{ label: 'site', href: 'https://example.com/' }],
            achievements: [{ textEn: 'Built SSR app', textRu: 'Сделал SSR-приложение' }]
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

const getErrors = (payload: unknown) => {
    const result = parseProfileInput(payload)

    if (result.ok) throw new Error('ожидались ошибки валидации')

    return result.errors
}

describe('parseProfileInput', () => {
    it('принимает валидный профиль и обрезает строки', () => {
        const result = parseProfileInput(createProfile())

        expect(result.ok).toBe(true)
        if (!result.ok) return

        expect(result.value.fullName).toBe('Daniil Kuzmin')
        expect(result.value.contacts).toHaveLength(1)
        expect(result.value.experience[0]?.links[0]?.href).toBe('https://example.com/')
        expect(result.value.skillGroups[0]?.skills[0]?.textEn).toBe('Vue')
    })

    it('требует обязательные поля профиля', () => {
        const profile = createProfile()
        profile.fullName = ''
        profile.titleEn = ''
        profile.summaryRu = ''

        const errors = getErrors(profile)

        expect(errors.fullName).toBe('required')
        expect(errors.titleEn).toBe('required')
        expect(errors.summaryRu).toBe('required')
    })

    it('проверяет длину и управляющие символы', () => {
        const profile = createProfile()
        profile.titleEn = 'A'
        profile.summaryEn = 'Frontend\u0001 developer'

        const errors = getErrors(profile)

        expect(errors.titleEn).toBe('tooShort')
        expect(errors.summaryEn).toBe('invalidFormat')
    })

    it('проверяет число лет опыта', () => {
        const profile = createProfile()
        profile.experienceYears = 81

        expect(getErrors(profile).experienceYears).toBe('invalidFormat')

        const wrongType = createProfile()
        wrongType.experienceYears = '7' as unknown as number

        expect(getErrors(wrongType).experienceYears).toBe('invalidFormat')
    })

    it('проверяет путь к CV', () => {
        const profile = createProfile()
        profile.cvUrlEn = 'cv.pdf'

        expect(getErrors(profile).cvUrlEn).toBe('invalidFormat')
    })

    it('проверяет вид контакта и схему ссылки', () => {
        const profile = createProfile()
        profile.contacts[0] = {
            ...profile.contacts[0]!,
            kind: 'fax' as ProfileContactKind
        }
        profile.contacts[0]!.href = 'not-a-link'

        const errors = getErrors(profile)

        expect(errors['contacts.0.kind']).toBe('invalidType')
        expect(errors['contacts.0.href']).toBe('invalidFormat')
    })

    it('требует boolean у внешней ссылки контакта', () => {
        const profile = createProfile()
        profile.contacts[0] = {
            ...profile.contacts[0]!,
            isExternal: 'yes' as unknown as boolean
        }

        expect(getErrors(profile)['contacts.0.isExternal']).toBe('invalidType')
    })

    it('проверяет вложенную ссылку опыта', () => {
        const profile = createProfile()
        profile.experience[0]!.links[0]!.href = 'ftp://example.com/'

        expect(getErrors(profile)['experience.0.links.0.href']).toBe('invalidFormat')
    })

    it('проверяет вложенное достижение опыта', () => {
        const profile = createProfile()
        profile.experience[0]!.achievements[0]!.textRu = ''

        expect(getErrors(profile)['experience.0.achievements.0.textRu']).toBe('required')
    })

    it('проверяет вложенный навык группы', () => {
        const profile = createProfile()
        profile.skillGroups[0]!.skills[0]!.textEn = ''

        expect(getErrors(profile)['skillGroups.0.skills.0.textEn']).toBe('required')
    })

    it('разрешает пустой descriptor у опыта', () => {
        const profile = createProfile()
        profile.experience[0]!.descriptorEn = ''
        profile.experience[0]!.descriptorRu = ''

        expect(parseProfileInput(profile).ok).toBe(true)
    })

    it('считает отсутствующие массивы пустыми', () => {
        const profile = createProfile()
        const payload = {
            ...profile,
            contacts: undefined,
            experience: undefined,
            education: undefined,
            languages: undefined,
            skillGroups: undefined
        }
        const result = parseProfileInput(payload)

        expect(result.ok).toBe(true)
        if (!result.ok) return

        expect(result.value.contacts).toEqual([])
        expect(result.value.experience).toEqual([])
        expect(result.value.skillGroups).toEqual([])
    })

    it('отклоняет массив неверного типа', () => {
        const profile = createProfile()
        const payload = { ...profile, contacts: 'nope' }

        expect(getErrors(payload).contacts).toBe('invalidType')
    })

    it('ограничивает количество групп навыков', () => {
        const profile = createProfile()
        profile.skillGroups = Array.from({ length: 31 }, (_, index) => ({
            titleEn: `Group ${index}`,
            titleRu: `Группа ${index}`,
            skills: []
        }))

        expect(getErrors(profile).skillGroups).toBe('tooMany')
    })

    it('ограничивает количество ссылок у опыта', () => {
        const profile = createProfile()
        profile.experience[0]!.links = Array.from({ length: 21 }, (_, index) => ({
            label: `Link ${index}`,
            href: 'https://example.com/'
        }))

        expect(getErrors(profile)['experience.0.links']).toBe('tooMany')
    })
})
