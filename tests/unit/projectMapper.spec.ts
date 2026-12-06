import { describe, expect, it } from 'vitest'
import { mapProjectRow, type ProjectRow } from '../../server/repositories/projectMapper'

const row: ProjectRow = {
    slug: 'leadgid-cpa',
    type: 'corporate',
    title_en: 'Leadgid CPA',
    title_ru: 'Leadgid CPA',
    description_en: 'Affiliate network',
    description_ru: 'Партнёрская сеть',
    demo: 'https://cpa.leadgid.ru/',
    repo: 'https://github.com/jedenkoor/example',
    image: '/images/projects/leadgid-cpa.svg',
    stack: '["Nuxt 3","TypeScript","SSR"]',
    year: 2025
}

describe('mapProjectRow', () => {
    it('выбирает локализованные тексты', () => {
        expect(mapProjectRow(row, 'en').description).toBe('Affiliate network')
        expect(mapProjectRow(row, 'ru').description).toBe('Партнёрская сеть')
    })

    it('разбирает stack из JSON и принимает уже разобранный mysql2', () => {
        expect(mapProjectRow(row, 'en').stack).toEqual(['Nuxt 3', 'TypeScript', 'SSR'])
        expect(mapProjectRow({ ...row, stack: ['Nuxt 3'] }, 'en').stack).toEqual(['Nuxt 3'])
    })

    it('сохраняет остальные поля и превращает NULL repo в undefined', () => {
        expect(mapProjectRow(row, 'en')).toEqual({
            slug: 'leadgid-cpa',
            title: 'Leadgid CPA',
            description: 'Affiliate network',
            demo: 'https://cpa.leadgid.ru/',
            repo: 'https://github.com/jedenkoor/example',
            image: '/images/projects/leadgid-cpa.svg',
            stack: ['Nuxt 3', 'TypeScript', 'SSR'],
            type: 'corporate',
            year: 2025
        })
        expect(mapProjectRow({ ...row, repo: null }, 'en').repo).toBeUndefined()
    })

    it('падает на неверном типе, битом JSON и не-массиве строк', () => {
        expect(() => mapProjectRow({ ...row, type: 'blog' }, 'en')).toThrow('Unknown project type')
        expect(() => mapProjectRow({ ...row, stack: 'Nuxt 3' }, 'en')).toThrow('not valid JSON')
        expect(() => mapProjectRow({ ...row, stack: '["Nuxt 3", 42]' }, 'en')).toThrow(
            'must be a JSON array of strings'
        )
    })
})
