import { describe, expect, it } from 'vitest'
import type {
    ProfileAdmin,
    ProfileAdminContact,
    ProfileAdminEducation,
    ProfileAdminExperience,
    ProfileAdminExperienceLink,
    ProfileAdminLanguage,
    ProfileAdminSkill,
    ProfileAdminSkillGroup,
    ProfileContactKind
} from '@/entities/profile/@x/server'
import type { FormFieldErrors } from '@/shared/constants'
import { parseProfileInput } from '../../../server/utils/admin/profileInput'

const createContact = (index = 0): ProfileAdminContact => ({
    kind: 'email',
    label: `Email ${index}`,
    href: `mailto:user${index}@example.com`,
    isExternal: false
})

const createExperience = (index = 0): ProfileAdminExperience => ({
    company: `Company ${index}`,
    descriptorEn: '',
    descriptorRu: '',
    role: 'Developer',
    periodEn: '2020',
    periodRu: '2020',
    isPublished: true,
    links: [],
    achievements: []
})

const createEducation = (index = 0): ProfileAdminEducation => ({
    degreeEn: `Degree ${index}`,
    degreeRu: `Степень ${index}`,
    institutionEn: 'LETI',
    institutionRu: 'ЛЭТИ',
    periodEn: '2020',
    periodRu: '2020'
})

const createLanguage = (index = 0): ProfileAdminLanguage => ({
    languageEn: `Language ${index}`,
    languageRu: `Язык ${index}`,
    levelEn: 'native',
    levelRu: 'родной'
})

const createSkill = (index = 0): ProfileAdminSkill => ({
    textEn: `Skill ${index}`,
    textRu: `Навык ${index}`
})

const createSkillGroup = (
    index = 0,
    skills: ProfileAdminSkill[] = [createSkill(index)]
): ProfileAdminSkillGroup => ({
    titleEn: `Group ${index}`,
    titleRu: `Группа ${index}`,
    skills
})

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
    contacts: [createContact()],
    experience: [
        {
            ...createExperience(),
            descriptorEn: 'Software development',
            descriptorRu: 'Разработка ПО',
            links: [{ label: 'site', href: 'https://example.com/' }],
            achievements: [{ textEn: 'Built SSR app', textRu: 'Сделал SSR-приложение' }]
        }
    ],
    education: [createEducation()],
    languages: [createLanguage()],
    skillGroups: [createSkillGroup()]
})

const getErrors = (payload: unknown): FormFieldErrors => {
    const result = parseProfileInput(payload)

    if (result.ok) throw new Error('ожидались ошибки валидации')

    return result.errors
}

const getValue = (payload: unknown): ProfileAdmin => {
    const result = parseProfileInput(payload)

    if (!result.ok) throw new Error(`неожиданные ошибки: ${Object.keys(result.errors).join(', ')}`)

    return result.value
}

type TextField =
    | 'fullName'
    | 'titleEn'
    | 'titleRu'
    | 'headlineEn'
    | 'headlineRu'
    | 'summaryEn'
    | 'summaryRu'
    | 'locationEn'
    | 'locationRu'

const TEXT_FIELDS: Array<{ field: TextField; min: number; max: number }> = [
    { field: 'fullName', min: 2, max: 120 },
    { field: 'titleEn', min: 2, max: 160 },
    { field: 'titleRu', min: 2, max: 160 },
    { field: 'headlineEn', min: 2, max: 255 },
    { field: 'headlineRu', min: 2, max: 255 },
    { field: 'summaryEn', min: 10, max: 4000 },
    { field: 'summaryRu', min: 10, max: 4000 },
    { field: 'locationEn', min: 2, max: 120 },
    { field: 'locationRu', min: 2, max: 120 }
]

const CONTACT_CASES: Array<{
    kind: ProfileContactKind
    validHref: string
    invalidHref: string
}> = [
    { kind: 'email', validHref: 'mailto:user@example.com', invalidHref: 'https://example.com/' },
    { kind: 'phone', validHref: 'tel:+79000000000', invalidHref: 'https://example.com/' },
    { kind: 'telegram', validHref: 'https://t.me/jedenkoor', invalidHref: 'mailto:user@example.com' },
    { kind: 'github', validHref: 'https://github.com/jedenkoor', invalidHref: 'ftp://example.com/' },
    { kind: 'linkedin', validHref: 'https://linkedin.com/in/jedenkoor', invalidHref: 'jedenkoor' }
]

type ArrayLimitCase = {
    name: string
    limit: number
    errorPath: string
    apply: (profile: ProfileAdmin, length: number) => void
}

const ARRAY_LIMIT_CASES: ArrayLimitCase[] = [
    {
        name: 'контакты',
        limit: 20,
        errorPath: 'contacts',
        apply: (profile, length) => {
            profile.contacts = Array.from({ length }, (_, index) => createContact(index))
        }
    },
    {
        name: 'опыт',
        limit: 30,
        errorPath: 'experience',
        apply: (profile, length) => {
            profile.experience = Array.from({ length }, (_, index) => createExperience(index))
        }
    },
    {
        name: 'образование',
        limit: 20,
        errorPath: 'education',
        apply: (profile, length) => {
            profile.education = Array.from({ length }, (_, index) => createEducation(index))
        }
    },
    {
        name: 'языки',
        limit: 20,
        errorPath: 'languages',
        apply: (profile, length) => {
            profile.languages = Array.from({ length }, (_, index) => createLanguage(index))
        }
    },
    {
        name: 'группы навыков',
        limit: 30,
        errorPath: 'skillGroups',
        apply: (profile, length) => {
            profile.skillGroups = Array.from({ length }, (_, index) => createSkillGroup(index))
        }
    },
    {
        name: 'ссылки опыта',
        limit: 20,
        errorPath: 'experience.0.links',
        apply: (profile, length) => {
            profile.experience[0]!.links = Array.from({ length }, (_, index) => ({
                label: `Link ${index}`,
                href: `https://example.com/${index}`
            }))
        }
    },
    {
        name: 'достижения опыта',
        limit: 50,
        errorPath: 'experience.0.achievements',
        apply: (profile, length) => {
            profile.experience[0]!.achievements = Array.from({ length }, (_, index) => ({
                textEn: `Achievement ${index}`,
                textRu: `Достижение ${index}`
            }))
        }
    },
    {
        name: 'навыки в группе',
        limit: 100,
        errorPath: 'skillGroups.0.skills',
        apply: (profile, length) => {
            profile.skillGroups[0]!.skills = Array.from({ length }, (_, index) => createSkill(index))
        }
    }
]

type InvalidItemCase = {
    name: string
    path: string
    apply: (profile: ProfileAdmin) => void
}

const INVALID_ITEM_CASES: InvalidItemCase[] = [
    {
        name: 'контакт',
        path: 'contacts.0',
        apply: profile => {
            profile.contacts = ['bad' as unknown as ProfileAdminContact]
        }
    },
    {
        name: 'опыт',
        path: 'experience.0',
        apply: profile => {
            profile.experience = ['bad' as unknown as ProfileAdminExperience]
        }
    },
    {
        name: 'образование',
        path: 'education.0',
        apply: profile => {
            profile.education = ['bad' as unknown as ProfileAdminEducation]
        }
    },
    {
        name: 'язык',
        path: 'languages.0',
        apply: profile => {
            profile.languages = ['bad' as unknown as ProfileAdminLanguage]
        }
    },
    {
        name: 'группа навыков',
        path: 'skillGroups.0',
        apply: profile => {
            profile.skillGroups = ['bad' as unknown as ProfileAdminSkillGroup]
        }
    },
    {
        name: 'ссылка опыта',
        path: 'experience.0.links.0',
        apply: profile => {
            profile.experience[0]!.links = ['bad' as unknown as ProfileAdminExperienceLink]
        }
    },
    {
        name: 'достижение опыта',
        path: 'experience.0.achievements.0',
        apply: profile => {
            profile.experience[0]!.achievements = [
                'bad'
            ] as unknown as ProfileAdminExperience['achievements']
        }
    },
    {
        name: 'навык группы',
        path: 'skillGroups.0.skills.0',
        apply: profile => {
            profile.skillGroups[0]!.skills = ['bad' as unknown as ProfileAdminSkill]
        }
    }
]

const TOP_LEVEL_ARRAYS = ['contacts', 'experience', 'education', 'languages', 'skillGroups'] as const

describe('parseProfileInput', () => {
    it('принимает валидный профиль и обрезает строки', () => {
        const value = getValue(createProfile())

        expect(value.fullName).toBe('Daniil Kuzmin')
        expect(value.contacts).toHaveLength(1)
        expect(value.experience[0]?.links[0]?.href).toBe('https://example.com/')
        expect(value.skillGroups[0]?.skills[0]?.textEn).toBe('Skill 0')
    })

    it('обрезает строки внутри вложенных массивов', () => {
        const profile = createProfile()
        profile.contacts[0]!.label = '  Email  '
        profile.experience[0]!.links[0]!.label = '  site  '
        profile.experience[0]!.achievements[0]!.textEn = '  Built SSR app  '

        const value = getValue(profile)

        expect(value.contacts[0]?.label).toBe('Email')
        expect(value.experience[0]?.links[0]?.label).toBe('site')
        expect(value.experience[0]?.achievements[0]?.textEn).toBe('Built SSR app')
    })

    it.each(TEXT_FIELDS)(
        '$field: проверяет пустое значение, границы и управляющий символ',
        ({ field, min, max }) => {
            const empty = createProfile()
            empty[field] = ''
            expect(getErrors(empty)[field]).toBe('required')

            const tooShort = createProfile()
            tooShort[field] = 'A'.repeat(min - 1)
            expect(getErrors(tooShort)[field]).toBe('tooShort')

            const minEdge = createProfile()
            minEdge[field] = 'A'.repeat(min)
            expect(parseProfileInput(minEdge).ok).toBe(true)

            const maxEdge = createProfile()
            maxEdge[field] = 'A'.repeat(max)
            expect(parseProfileInput(maxEdge).ok).toBe(true)

            const tooLong = createProfile()
            tooLong[field] = 'A'.repeat(max + 1)
            expect(getErrors(tooLong)[field]).toBe('tooLong')

            const controlChar = createProfile()
            controlChar[field] = `${'A'.repeat(min)}\u0001`
            expect(getErrors(controlChar)[field]).toBe('invalidFormat')
        }
    )

    it.each(CONTACT_CASES)('принимает контакт $kind с правильной схемой', ({ kind, validHref }) => {
        const profile = createProfile()
        profile.contacts[0] = { ...createContact(), kind, href: validHref }

        expect(parseProfileInput(profile).ok).toBe(true)
    })

    it.each(CONTACT_CASES)('отклоняет $kind с чужой схемой', ({ kind, invalidHref }) => {
        const profile = createProfile()
        profile.contacts[0] = { ...createContact(), kind, href: invalidHref }

        expect(getErrors(profile)['contacts.0.href']).toBe('invalidFormat')
    })

    it('требует boolean у внешней ссылки контакта', () => {
        const profile = createProfile()
        profile.contacts[0] = {
            ...profile.contacts[0]!,
            isExternal: 'yes' as unknown as boolean
        }

        expect(getErrors(profile)['contacts.0.isExternal']).toBe('invalidType')
    })

    it('требует boolean у публикации опыта', () => {
        const profile = createProfile()
        profile.experience[0] = {
            ...profile.experience[0]!,
            isPublished: 'yes' as unknown as boolean
        }

        expect(getErrors(profile)['experience.0.isPublished']).toBe('invalidType')
    })

    it.each([
        ['нижняя граница', 0, undefined],
        ['верхняя граница', 80, undefined],
        ['ниже нуля', -1, 'invalidFormat'],
        ['выше максимума', 81, 'invalidFormat'],
        ['дробное', 7.5, 'invalidFormat'],
        ['строка', '7', 'invalidFormat'],
        ['null', null, 'invalidFormat']
    ])('проверяет experienceYears: %s', (_, experienceYears, expected) => {
        const payload = { ...createProfile(), experienceYears }

        if (expected === undefined) expect(parseProfileInput(payload).ok).toBe(true)
        else expect(getErrors(payload).experienceYears).toBe(expected)
    })

    it.each([
        ['локальный путь', '/cv/en.pdf', undefined],
        ['URL', 'https://example.com/cv.pdf', undefined],
        ['пустой', '', 'required'],
        ['без схемы', 'cv.pdf', 'invalidFormat'],
        ['слишком длинный', `/${'a'.repeat(256)}`, 'tooLong']
    ])('проверяет cvUrlEn: %s', (_, cvUrlEn, expected) => {
        const payload = { ...createProfile(), cvUrlEn }

        if (expected === undefined) expect(parseProfileInput(payload).ok).toBe(true)
        else expect(getErrors(payload).cvUrlEn).toBe(expected)
    })

    it.each(ARRAY_LIMIT_CASES)('$name: принимает ровно $limit', ({ limit, apply }) => {
        const profile = createProfile()
        apply(profile, limit)

        expect(parseProfileInput(profile).ok).toBe(true)
    })

    it.each(ARRAY_LIMIT_CASES)('$name: отклоняет больше $limit', ({ limit, errorPath, apply }) => {
        const profile = createProfile()
        apply(profile, limit + 1)

        expect(getErrors(profile)[errorPath]).toBe('tooMany')
    })

    it.each(INVALID_ITEM_CASES)('отклоняет не-объект в массиве: $name', ({ path, apply }) => {
        const profile = createProfile()
        apply(profile)

        expect(getErrors(profile)[path]).toBe('invalidType')
    })

    it.each(TOP_LEVEL_ARRAYS)('отклоняет не-массив в поле %s', field => {
        const payload = { ...createProfile(), [field]: 'nope' }

        expect(getErrors(payload)[field]).toBe('invalidType')
    })

    it.each([
        ['ссылки опыта', 'experience.0.links'],
        ['достижения опыта', 'experience.0.achievements'],
        ['навыки группы', 'skillGroups.0.skills']
    ])('отклоняет не-массив во вложенном поле: %s', (_, path) => {
        const profile = createProfile()
        const parts = path.split('.')
        const field = parts.at(-1)

        if (!field) throw new Error('пустой путь')

        const parentPath = parts.slice(0, -1).join('.')
        const parent =
            parentPath === 'experience.0' ? profile.experience[0] : profile.skillGroups[0]

        if (!parent) throw new Error('нет родительского элемента')

        ;(parent as unknown as Record<string, unknown>)[field] = 'nope'

        expect(getErrors(profile)[path]).toBe('invalidType')
    })

    it('строит пути для элементов с индексом больше нуля', () => {
        const profile = createProfile()
        profile.contacts.push(createContact(1))
        profile.contacts[1]!.href = 'not-a-link'
        profile.experience.push(createExperience(1))
        profile.experience[1]!.links.push({ label: 'site', href: 'bad' })
        profile.skillGroups.push(createSkillGroup(1))
        profile.skillGroups[1]!.skills[0]!.textEn = ''

        const errors = getErrors(profile)

        expect(errors['contacts.1.href']).toBe('invalidFormat')
        expect(errors['experience.1.links.0.href']).toBe('invalidFormat')
        expect(errors['skillGroups.1.skills.0.textEn']).toBe('required')
    })

    it('сохраняет порядок массивов', () => {
        const profile = createProfile()
        profile.contacts = [createContact(2), createContact(1)]
        profile.experience = [createExperience(2), createExperience(1)]
        profile.skillGroups = [createSkillGroup(2), createSkillGroup(1)]

        const value = getValue(profile)

        expect(value.contacts.map(contact => contact.label)).toEqual(['Email 2', 'Email 1'])
        expect(value.experience.map(item => item.company)).toEqual(['Company 2', 'Company 1'])
        expect(value.skillGroups.map(group => group.titleEn)).toEqual(['Group 2', 'Group 1'])
    })

    it('разрешает пустой descriptor у опыта', () => {
        const profile = createProfile()
        profile.experience[0]!.descriptorEn = ''
        profile.experience[0]!.descriptorRu = ''

        expect(parseProfileInput(profile).ok).toBe(true)
    })

    it('считает отсутствующие массивы пустыми', () => {
        const payload = {
            ...createProfile(),
            contacts: undefined,
            experience: undefined,
            education: undefined,
            languages: undefined,
            skillGroups: undefined
        }
        const value = getValue(payload)

        expect(value.contacts).toEqual([])
        expect(value.experience).toEqual([])
        expect(value.education).toEqual([])
        expect(value.languages).toEqual([])
        expect(value.skillGroups).toEqual([])
    })

    it.each([
        ['null', null],
        ['undefined', undefined],
        ['число', 42],
        ['строка', 'text'],
        ['массив', []],
        ['boolean', true]
    ])('не бросает исключение на входе: %s', (_, payload) => {
        expect(() => parseProfileInput(payload)).not.toThrow()
        expect(parseProfileInput(payload).ok).toBe(false)
    })
})
