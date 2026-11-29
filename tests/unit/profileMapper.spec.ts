import { describe, expect, it } from 'vitest'
import { mapProfileRows, type ProfileContentRows } from '../../server/repositories/profileMapper'

const rows: ProfileContentRows = {
    profile: {
        full_name: 'Daniil Kuzmin',
        title_en: 'Senior Frontend Developer',
        title_ru: 'Senior Frontend-разработчик',
        headline_en: 'Vue and Nuxt',
        headline_ru: 'Vue и Nuxt',
        summary_en: 'Short summary',
        summary_ru: 'Краткое описание',
        location_en: 'Moscow',
        location_ru: 'Москва',
        experience_years: 7,
        cv_url_en: '/cv/daniil-kuzmin-frontend-developer-en.pdf',
        cv_url_ru: '/cv/daniil-kuzmin-frontend-developer-ru.pdf'
    },
    contacts: [
        { kind: 'email', label: 'mail@example.com', href: 'mailto:mail@example.com', is_external: 0 },
        { kind: 'github', label: 'GitHub', href: 'https://github.com/example', is_external: 1 }
    ],
    experience: [
        {
            id: 1,
            company: 'Leadgid',
            descriptor_en: 'Lead generation',
            descriptor_ru: 'Лидогенерация',
            role: 'Frontend developer',
            period_en: '2021 — 2026',
            period_ru: '2021 — 2026'
        },
        {
            id: 2,
            company: 'Moire',
            descriptor_en: null,
            descriptor_ru: null,
            role: 'Frontend developer',
            period_en: '2019 — 2021',
            period_ru: '2019 — 2021'
        }
    ],
    experienceLinks: [
        { experience_id: 1, label: 'CPA', href: 'https://example.com/cpa' },
        { experience_id: 1, label: 'CDP', href: 'https://example.com/cdp' },
        { experience_id: 2, label: 'Site', href: 'https://example.com/site' }
    ],
    experienceAchievements: [
        { experience_id: 1, text_en: 'Built CPA', text_ru: 'Сделал CPA' },
        { experience_id: 2, text_en: 'Built site', text_ru: 'Сделал сайт' }
    ],
    education: [
        {
            degree_en: 'Bachelor',
            degree_ru: 'Бакалавр',
            institution_en: 'University',
            institution_ru: 'Университет',
            period_en: '2015 — 2019',
            period_ru: '2015 — 2019'
        }
    ],
    languages: [{ language_en: 'English', language_ru: 'Английский', level_en: 'B2', level_ru: 'B2' }],
    skillGroups: [
        { id: 1, title_en: 'Core', title_ru: 'Основа' },
        { id: 2, title_en: 'Tools', title_ru: 'Инструменты' }
    ],
    skills: [
        { group_id: 1, text_en: 'Vue', text_ru: 'Vue' },
        { group_id: 2, text_en: 'Vite', text_ru: 'Vite' }
    ]
}

describe('mapProfileRows', () => {
    it('локализует текстовые поля профиля', () => {
        expect(mapProfileRows(rows, 'en').title).toBe('Senior Frontend Developer')
        expect(mapProfileRows(rows, 'ru').title).toBe('Senior Frontend-разработчик')
        expect(mapProfileRows(rows, 'ru').location).toBe('Москва')
        expect(mapProfileRows(rows, 'en').cvUrl).toBe('/cv/daniil-kuzmin-frontend-developer-en.pdf')
        expect(mapProfileRows(rows, 'ru').cvUrl).toBe('/cv/daniil-kuzmin-frontend-developer-ru.pdf')
    })

    it('преобразует признак внешней ссылки в boolean', () => {
        const [email, github] = mapProfileRows(rows, 'en').contacts

        expect(email?.isExternal).toBe(false)
        expect(github?.isExternal).toBe(true)
    })

    it('падает на неизвестном типе контакта', () => {
        expect(() =>
            mapProfileRows({ ...rows, contacts: [{ ...rows.contacts[0]!, kind: 'skype' }] }, 'en')
        ).toThrowError(/Unknown contact kind/)
    })

    it('группирует ссылки и достижения по месту работы', () => {
        const [leadgid, moire] = mapProfileRows(rows, 'en').experience

        expect(leadgid?.projects).toEqual([
            { label: 'CPA', href: 'https://example.com/cpa' },
            { label: 'CDP', href: 'https://example.com/cdp' }
        ])
        expect(leadgid?.achievements).toEqual(['Built CPA'])
        expect(moire?.projects).toEqual([{ label: 'Site', href: 'https://example.com/site' }])
    })

    it('локализует достижения и описания мест работы', () => {
        const [leadgid] = mapProfileRows(rows, 'ru').experience

        expect(leadgid?.achievements).toEqual(['Сделал CPA'])
        expect(leadgid?.descriptor).toBe('Лидогенерация')
    })

    it('не оставляет пустое описание места работы', () => {
        expect(mapProfileRows(rows, 'en').experience[1]?.descriptor).toBeUndefined()
    })

    it('группирует навыки по группам в порядке сортировки', () => {
        expect(mapProfileRows(rows, 'ru').skills).toEqual([
            { title: 'Основа', items: ['Vue'] },
            { title: 'Инструменты', items: ['Vite'] }
        ])
    })

    it('возвращает пустой список навыков для группы без элементов', () => {
        const profile = mapProfileRows({ ...rows, skills: [] }, 'en')

        expect(profile.skills).toEqual([
            { title: 'Core', items: [] },
            { title: 'Tools', items: [] }
        ])
    })

    it('локализует образование и языки', () => {
        const profile = mapProfileRows(rows, 'ru')

        expect(profile.education).toEqual([
            { degree: 'Бакалавр', institution: 'Университет', period: '2015 — 2019' }
        ])
        expect(profile.languages).toEqual([{ language: 'Английский', level: 'B2' }])
    })
})
