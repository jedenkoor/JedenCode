import { describe, expect, it } from 'vitest'
import type { ProfileContactKind } from '@/entities/profile/@x/server'
import {
    mapProfileRowsToAdmin,
    type AdminProfileContentRows
} from '../../../server/repositories/admin/profileMapper'

const createRows = (): AdminProfileContentRows => ({
    profile: {
        full_name: 'Daniil Kuzmin',
        title_en: 'Frontend developer',
        title_ru: 'Фронтенд-разработчик',
        headline_en: 'Vue and Nuxt',
        headline_ru: 'Vue и Nuxt',
        summary_en: 'Frontend developer',
        summary_ru: 'Фронтенд-разработчик',
        location_en: 'Remote',
        location_ru: 'Удалённо',
        experience_years: 7,
        cv_url_en: '/cv/en.pdf',
        cv_url_ru: '/cv/ru.pdf'
    },
    contacts: [
        { kind: 'email', label: 'Email', href: 'mailto:a@b.c', is_external: 0 },
        { kind: 'telegram', label: 'Telegram', href: 'https://t.me/jedenkoor', is_external: 1 }
    ],
    experience: [
        {
            id: 10,
            company: 'Elisoft',
            descriptor_en: null,
            descriptor_ru: 'Разработка ПО',
            role: 'Frontend Developer',
            period_en: '2026 — present',
            period_ru: '2026 — настоящее время',
            is_published: 1
        },
        {
            id: 11,
            company: 'Old company',
            descriptor_en: 'Old descriptor',
            descriptor_ru: null,
            role: 'Developer',
            period_en: '2020',
            period_ru: '2020',
            is_published: 0
        }
    ],
    experienceLinks: [
        { experience_id: 11, label: 'old', href: 'https://old.example.com/' },
        { experience_id: 10, label: 'site', href: 'https://example.com/' }
    ],
    experienceAchievements: [
        { experience_id: 10, text_en: 'Built an app', text_ru: 'Сделал приложение' },
        { experience_id: 11, text_en: 'Legacy', text_ru: 'Легаси' }
    ],
    education: [
        {
            degree_en: 'Bachelor',
            degree_ru: 'Бакалавр',
            institution_en: 'LETI',
            institution_ru: 'ЛЭТИ',
            period_en: '2014 — 2020',
            period_ru: '2014 — 2020'
        }
    ],
    languages: [
        {
            language_en: 'Russian',
            language_ru: 'Русский',
            level_en: 'native',
            level_ru: 'родной'
        }
    ],
    skillGroups: [
        { id: 1, title_en: 'Frontend', title_ru: 'Frontend' },
        { id: 2, title_en: 'Quality', title_ru: 'Качество' }
    ],
    skills: [
        { group_id: 2, text_en: 'SSR', text_ru: 'SSR' },
        { group_id: 1, text_en: 'Vue', text_ru: 'Vue' }
    ]
})

describe('mapProfileRowsToAdmin', () => {
    it('переносит обе локали и служебные поля профиля', () => {
        const result = mapProfileRowsToAdmin(createRows())

        expect(result).toMatchObject({
            fullName: 'Daniil Kuzmin',
            titleEn: 'Frontend developer',
            titleRu: 'Фронтенд-разработчик',
            headlineEn: 'Vue and Nuxt',
            headlineRu: 'Vue и Nuxt',
            experienceYears: 7,
            cvUrlEn: '/cv/en.pdf',
            cvUrlRu: '/cv/ru.pdf'
        })
    })

    it('превращает флаги в boolean', () => {
        const result = mapProfileRowsToAdmin(createRows())

        expect(result.contacts[0]?.isExternal).toBe(false)
        expect(result.contacts[1]?.isExternal).toBe(true)
        expect(result.experience[0]?.isPublished).toBe(true)
        expect(result.experience[1]?.isPublished).toBe(false)
    })

    it('оставляет пустой descriptor пустой строкой', () => {
        const result = mapProfileRowsToAdmin(createRows())

        expect(result.experience[0]?.descriptorEn).toBe('')
        expect(result.experience[1]?.descriptorRu).toBe('')
    })

    it('группирует ссылки и достижения по опыту', () => {
        const result = mapProfileRowsToAdmin(createRows())

        expect(result.experience[0]?.links).toEqual([
            { label: 'site', href: 'https://example.com/' }
        ])
        expect(result.experience[1]?.links).toEqual([
            { label: 'old', href: 'https://old.example.com/' }
        ])
        expect(result.experience[0]?.achievements).toEqual([
            { textEn: 'Built an app', textRu: 'Сделал приложение' }
        ])
    })

    it('группирует навыки по группам', () => {
        const result = mapProfileRowsToAdmin(createRows())

        expect(result.skillGroups[0]?.skills).toEqual([{ textEn: 'Vue', textRu: 'Vue' }])
        expect(result.skillGroups[1]?.skills).toEqual([{ textEn: 'SSR', textRu: 'SSR' }])
    })

    it('переносит образование и языки', () => {
        const result = mapProfileRowsToAdmin(createRows())

        expect(result.education[0]).toEqual({
            degreeEn: 'Bachelor',
            degreeRu: 'Бакалавр',
            institutionEn: 'LETI',
            institutionRu: 'ЛЭТИ',
            periodEn: '2014 — 2020',
            periodRu: '2014 — 2020'
        })
        expect(result.languages[0]).toEqual({
            languageEn: 'Russian',
            languageRu: 'Русский',
            levelEn: 'native',
            levelRu: 'родной'
        })
    })

    it('возвращает пустые вложенные массивы, когда дочерних строк нет', () => {
        const rows = createRows()
        rows.contacts = []
        rows.experience = []
        rows.experienceLinks = []
        rows.experienceAchievements = []
        rows.education = []
        rows.languages = []
        rows.skillGroups = []
        rows.skills = []

        const result = mapProfileRowsToAdmin(rows)

        expect(result.contacts).toEqual([])
        expect(result.experience).toEqual([])
        expect(result.education).toEqual([])
        expect(result.languages).toEqual([])
        expect(result.skillGroups).toEqual([])
        expect(result.fullName).toBe('Daniil Kuzmin')
    })

    it('игнорирует ссылки, достижения и навыки без родителя', () => {
        const baseline = mapProfileRowsToAdmin(createRows())
        const rows = createRows()

        rows.experienceLinks.push({
            experience_id: 999,
            label: 'ghost',
            href: 'https://ghost.example.com/'
        })
        rows.experienceAchievements.push({
            experience_id: 999,
            text_en: 'Ghost achievement',
            text_ru: 'Призрачное достижение'
        })
        rows.skills.push({ group_id: 999, text_en: 'Ghost skill', text_ru: 'Призрачный навык' })

        const result = mapProfileRowsToAdmin(rows)

        expect(result.experience).toEqual(baseline.experience)
        expect(result.skillGroups).toEqual(baseline.skillGroups)
    })

    it('сохраняет порядок ссылок, достижений и навыков', () => {
        const rows = createRows()

        rows.experienceLinks = [
            { experience_id: 10, label: 'first', href: 'https://first.example.com/' },
            { experience_id: 10, label: 'second', href: 'https://second.example.com/' },
            { experience_id: 10, label: 'third', href: 'https://third.example.com/' }
        ]
        rows.experienceAchievements = [
            { experience_id: 10, text_en: 'First', text_ru: 'Первое' },
            { experience_id: 10, text_en: 'Second', text_ru: 'Второе' },
            { experience_id: 10, text_en: 'Third', text_ru: 'Третье' }
        ]
        rows.skills = [
            { group_id: 1, text_en: 'Vue', text_ru: 'Vue' },
            { group_id: 1, text_en: 'Nuxt', text_ru: 'Nuxt' },
            { group_id: 2, text_en: 'SSR', text_ru: 'SSR' }
        ]

        const result = mapProfileRowsToAdmin(rows)

        expect(result.experience[0]?.links.map(link => link.label)).toEqual([
            'first',
            'second',
            'third'
        ])
        expect(result.experience[0]?.achievements.map(item => item.textEn)).toEqual([
            'First',
            'Second',
            'Third'
        ])
        expect(result.skillGroups[0]?.skills.map(skill => skill.textEn)).toEqual(['Vue', 'Nuxt'])
    })

    it('сохраняет порядок опыта из строк', () => {
        const rows = createRows()
        rows.experience = [rows.experience[1]!, rows.experience[0]!]

        const result = mapProfileRowsToAdmin(rows)

        expect(result.experience.map(item => item.company)).toEqual(['Old company', 'Elisoft'])
    })

    it('переносит несколько записей образования и языков', () => {
        const rows = createRows()

        rows.education = [
            {
                degree_en: 'Master',
                degree_ru: 'Магистр',
                institution_en: 'SPbU',
                institution_ru: 'СПбГУ',
                period_en: '2020 — 2022',
                period_ru: '2020 — 2022'
            },
            ...rows.education
        ]
        rows.languages = [
            {
                language_en: 'English',
                language_ru: 'Английский',
                level_en: 'B2',
                level_ru: 'B2'
            },
            ...rows.languages
        ]

        const result = mapProfileRowsToAdmin(rows)

        expect(result.education.map(item => item.degreeEn)).toEqual(['Master', 'Bachelor'])
        expect(result.languages.map(item => item.languageEn)).toEqual(['English', 'Russian'])
    })

    it.each(['email', 'phone', 'telegram', 'github', 'linkedin'] as ProfileContactKind[])(
        'переносит контакт %s',
        kind => {
            const rows = createRows()
            rows.contacts = [
                {
                    kind,
                    label: kind,
                    href: 'https://example.com/',
                    is_external: 0
                }
            ]

            const result = mapProfileRowsToAdmin(rows)

            expect(result.contacts[0]).toEqual({
                kind,
                label: kind,
                href: 'https://example.com/',
                isExternal: false
            })
        }
    )

    it('падает на неизвестном виде контакта', () => {
        const rows = createRows()
        rows.contacts[0] = { ...rows.contacts[0]!, kind: 'fax' }

        expect(() => mapProfileRowsToAdmin(rows)).toThrow('Unknown contact kind')
    })
})
