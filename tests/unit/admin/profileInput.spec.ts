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
import type { FormFieldError, FormFieldErrors } from '@/shared/constants'
import { PROFILE_LIMITS, parseProfileInput } from '../../../server/utils/admin/profileInput'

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

describe('parseProfileInput', () => {
    it('принимает валидный профиль и обрезает строки во вложенных массивах', () => {
        const profile = createProfile()
        profile.fullName = '  Daniil  '
        profile.contacts[0]!.label = '  Email  '
        profile.experience[0]!.links[0]!.label = '  site  '
        profile.experience[0]!.achievements[0]!.textEn = '  Built  '

        const value = getValue(profile)

        expect(value.fullName).toBe('Daniil')
        expect(value.contacts[0]?.label).toBe('Email')
        expect(value.experience[0]?.links[0]?.label).toBe('site')
        expect(value.experience[0]?.achievements[0]?.textEn).toBe('Built')
    })

    it('проверяет обязательность, границы и управляющие символы на типовых полях', () => {
        const required = createProfile()
        required.fullName = ''
        expect(getErrors(required).fullName).toBe('required')

        const tooShort = createProfile()
        tooShort.fullName = 'A'.repeat(PROFILE_LIMITS.fullName.min - 1)
        expect(getErrors(tooShort).fullName).toBe('tooShort')

        const tooLong = createProfile()
        tooLong.fullName = 'A'.repeat(PROFILE_LIMITS.fullName.max + 1)
        expect(getErrors(tooLong).fullName).toBe('tooLong')

        const titleTooLong = createProfile()
        titleTooLong.titleEn = 'A'.repeat(PROFILE_LIMITS.title.max + 1)
        expect(getErrors(titleTooLong).titleEn).toBe('tooLong')

        const summaryTooShort = createProfile()
        summaryTooShort.summaryEn = 'A'.repeat(PROFILE_LIMITS.summary.min - 1)
        expect(getErrors(summaryTooShort).summaryEn).toBe('tooShort')

        const controlChar = createProfile()
        controlChar.locationEn = 'A\u0001'
        expect(getErrors(controlChar).locationEn).toBe('invalidFormat')
    })

    it('проверяет все виды контактов и их схемы', () => {
        for (const { kind, validHref, invalidHref } of CONTACT_CASES) {
            const valid = createProfile()
            valid.contacts[0] = { ...createContact(), kind, href: validHref }
            expect(parseProfileInput(valid).ok).toBe(true)

            const invalid = createProfile()
            invalid.contacts[0] = { ...createContact(), kind, href: invalidHref }
            expect(getErrors(invalid)['contacts.0.href']).toBe('invalidFormat')
        }
    })

    it('отклоняет неизвестный вид контакта', () => {
        const profile = createProfile()
        profile.contacts[0] = {
            ...profile.contacts[0]!,
            kind: 'fax' as ProfileContactKind
        }

        expect(getErrors(profile)['contacts.0.kind']).toBe('invalidType')
    })

    it('проверяет boolean-флаги', () => {
        const profile = createProfile()
        profile.contacts[0] = {
            ...profile.contacts[0]!,
            isExternal: 'yes' as unknown as boolean
        }
        profile.experience[0] = {
            ...profile.experience[0]!,
            isPublished: 'yes' as unknown as boolean
        }

        const errors = getErrors(profile)

        expect(errors['contacts.0.isExternal']).toBe('invalidType')
        expect(errors['experience.0.isPublished']).toBe('invalidType')
    })

    it('проверяет число лет опыта', () => {
        const cases: Array<[unknown, FormFieldError | undefined]> = [
            [0, undefined],
            [80, undefined],
            [-1, 'invalidFormat'],
            [81, 'invalidFormat'],
            [7.5, 'invalidFormat'],
            ['7', 'invalidFormat'],
            [null, 'invalidFormat']
        ]

        for (const [experienceYears, expected] of cases) {
            const payload = { ...createProfile(), experienceYears }

            if (expected === undefined) expect(parseProfileInput(payload).ok).toBe(true)
            else expect(getErrors(payload).experienceYears).toBe(expected)
        }
    })

    it('проверяет путь к CV', () => {
        const cases: Array<[string, FormFieldError | undefined]> = [
            ['/cv/en.pdf', undefined],
            ['https://example.com/cv.pdf', undefined],
            ['', 'required'],
            ['cv.pdf', 'invalidFormat'],
            [`/${'a'.repeat(256)}`, 'tooLong']
        ]

        for (const [cvUrlEn, expected] of cases) {
            const payload = { ...createProfile(), cvUrlEn }

            if (expected === undefined) expect(parseProfileInput(payload).ok).toBe(true)
            else expect(getErrors(payload).cvUrlEn).toBe(expected)
        }
    })

    it('соблюдает лимиты всех массивов', () => {
        for (const testCase of ARRAY_LIMIT_CASES) {
            const atLimit = createProfile()
            testCase.apply(atLimit, testCase.limit)
            expect(parseProfileInput(atLimit).ok).toBe(true)

            const overLimit = createProfile()
            testCase.apply(overLimit, testCase.limit + 1)
            expect(getErrors(overLimit)[testCase.errorPath]).toBe('tooMany')
        }
    })

    it('отклоняет не-объекты во всех массивах', () => {
        for (const testCase of INVALID_ITEM_CASES) {
            const profile = createProfile()
            testCase.apply(profile)

            expect(getErrors(profile)[testCase.path]).toBe('invalidType')
        }
    })

    it('отклоняет не-массивы в корневых и вложенных полях', () => {
        for (const field of ['contacts', 'experience', 'education', 'languages', 'skillGroups']) {
            const payload = { ...createProfile(), [field]: 'nope' }

            expect(getErrors(payload)[field]).toBe('invalidType')
        }

        const profile = createProfile()
        ;(profile.experience[0] as unknown as Record<string, unknown>).links = 'nope'
        ;(profile.skillGroups[0] as unknown as Record<string, unknown>).skills = 'nope'

        const errors = getErrors(profile)
        expect(errors['experience.0.links']).toBe('invalidType')
        expect(errors['skillGroups.0.skills']).toBe('invalidType')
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

    it('сохраняет порядок и разрешает пустой descriptor', () => {
        const profile = createProfile()
        profile.contacts = [createContact(2), createContact(1)]
        profile.experience = [createExperience(2), createExperience(1)]
        profile.skillGroups = [createSkillGroup(2), createSkillGroup(1)]
        profile.experience[0]!.descriptorEn = ''

        const value = getValue(profile)

        expect(value.contacts.map(contact => contact.label)).toEqual(['Email 2', 'Email 1'])
        expect(value.experience.map(item => item.company)).toEqual(['Company 2', 'Company 1'])
        expect(value.skillGroups.map(group => group.titleEn)).toEqual(['Group 2', 'Group 1'])
        expect(value.experience[0]?.descriptorEn).toBe('')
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

    it('не бросает исключение на произвольном входе', () => {
        for (const payload of [null, undefined, 42, 'text', [], true]) {
            expect(() => parseProfileInput(payload)).not.toThrow()
            expect(parseProfileInput(payload).ok).toBe(false)
        }
    })
})
