import { describe, expect, it } from 'vitest'
import { mapProjectRowToAdmin, type ProjectAdminRow } from '../../../server/repositories/projectMapper'

const row: ProjectAdminRow = {
    id: 7,
    slug: 'leadgid-cpa',
    type: 'corporate',
    title_en: 'Leadgid CPA',
    title_ru: 'Leadgid CPA (RU)',
    description_en: 'Affiliate network',
    description_ru: 'Партнёрская сеть',
    demo: 'https://cpa.leadgid.ru/',
    repo: 'https://github.com/jedenkoor/example',
    image: '/images/projects/leadgid-cpa.svg',
    stack: '["Nuxt 3","TypeScript"]',
    year: 2025,
    is_published: 1
}

describe('mapProjectRowToAdmin', () => {
    it('переносит обе локали и служебные поля', () => {
        expect(mapProjectRowToAdmin(row)).toEqual({
            id: 7,
            slug: 'leadgid-cpa',
            type: 'corporate',
            titleEn: 'Leadgid CPA',
            titleRu: 'Leadgid CPA (RU)',
            descriptionEn: 'Affiliate network',
            descriptionRu: 'Партнёрская сеть',
            demo: 'https://cpa.leadgid.ru/',
            repo: 'https://github.com/jedenkoor/example',
            image: '/images/projects/leadgid-cpa.svg',
            stack: ['Nuxt 3', 'TypeScript'],
            year: 2025,
            isPublished: true
        })
    })

    it('оставляет пустой репозиторий как null', () => {
        expect(mapProjectRowToAdmin({ ...row, repo: null }).repo).toBeNull()
    })

    it('превращает флаг публикации в boolean', () => {
        expect(mapProjectRowToAdmin({ ...row, is_published: 0 }).isPublished).toBe(false)
        expect(mapProjectRowToAdmin({ ...row, is_published: 1 }).isPublished).toBe(true)
    })

    it('принимает stack, уже разобранный mysql2', () => {
        expect(mapProjectRowToAdmin({ ...row, stack: ['Vue'] }).stack).toEqual(['Vue'])
    })

    it('падает на неизвестном типе проекта', () => {
        expect(() => mapProjectRowToAdmin({ ...row, type: 'blog' })).toThrow('Unknown project type')
    })

    it('падает на битом JSON в stack', () => {
        expect(() => mapProjectRowToAdmin({ ...row, stack: 'Nuxt 3' })).toThrow('not valid JSON')
    })
})
