import { describe, expect, it } from 'vitest'
import { PROJECT_LIMITS, parseProjectInput } from '../../../server/utils/admin/projectInput'

const valid = {
    slug: 'leadgid-cpa',
    type: 'corporate',
    titleEn: 'Leadgid CPA',
    titleRu: 'Leadgid CPA (RU)',
    descriptionEn: 'Affiliate network for banks',
    descriptionRu: 'Партнёрская сеть для банков',
    demo: 'https://cpa.leadgid.ru/',
    repo: 'https://github.com/jedenkoor/example',
    image: '/images/projects/leadgid-cpa.svg',
    stack: ['Nuxt 3', 'TypeScript'],
    year: 2025,
    isPublished: true
}

describe('parseProjectInput', () => {
    it('принимает корректные данные', () => {
        expect(parseProjectInput(valid)).toEqual({ ok: true, value: valid })
    })

    it('обрезает пробелы и приводит стек к уникальным значениям', () => {
        const result = parseProjectInput({
            ...valid,
            slug: '  leadgid-cpa  ',
            titleEn: '  Leadgid CPA  ',
            stack: [' Nuxt 3 ', 'Nuxt 3', ' TypeScript ']
        })

        expect(result).toEqual({
            ok: true,
            value: { ...valid, titleEn: 'Leadgid CPA', stack: ['Nuxt 3', 'TypeScript'] }
        })
    })

    it('превращает пустой репозиторий в null', () => {
        const result = parseProjectInput({ ...valid, repo: '   ' })

        expect(result).toEqual({ ok: true, value: { ...valid, repo: null } })
    })

    it('требует обязательные поля', () => {
        expect(parseProjectInput({})).toEqual({
            ok: false,
            errors: {
                slug: 'required',
                type: 'invalidType',
                titleEn: 'required',
                titleRu: 'required',
                descriptionEn: 'required',
                descriptionRu: 'required',
                demo: 'required',
                image: 'required',
                stack: 'invalidFormat',
                year: 'invalidFormat',
                isPublished: 'invalidType'
            }
        })
    })

    it('проверяет slug', () => {
        expect(parseProjectInput({ ...valid, slug: 'a' }).errors?.slug).toBe('tooShort')
        expect(parseProjectInput({ ...valid, slug: 'A'.repeat(3) }).errors?.slug).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, slug: 'with space' }).errors?.slug).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, slug: 'a'.repeat(PROJECT_LIMITS.slug.max + 1) }).errors?.slug).toBe(
            'tooLong'
        )
    })

    it('проверяет тип проекта', () => {
        expect(parseProjectInput({ ...valid, type: 'blog' }).errors?.type).toBe('invalidType')
    })

    it('проверяет длины и символы заголовков и описаний', () => {
        expect(parseProjectInput({ ...valid, titleRu: 'я' }).errors?.titleRu).toBe('tooShort')
        expect(parseProjectInput({ ...valid, titleEn: 'a'.repeat(PROJECT_LIMITS.title.max + 1) }).errors?.titleEn).toBe(
            'tooLong'
        )
        expect(parseProjectInput({ ...valid, descriptionEn: 'коротко' }).errors?.descriptionEn).toBe('tooShort')
        expect(parseProjectInput({ ...valid, descriptionRu: 'строка описания\u0000' }).errors?.descriptionRu).toBe(
            'invalidFormat'
        )
    })

    it('принимает переводы строк в описании', () => {
        expect(
            parseProjectInput({ ...valid, descriptionRu: 'Первая строка\nВторая строка описания' }).ok
        ).toBe(true)
    })

    it('проверяет ссылки', () => {
        expect(parseProjectInput({ ...valid, demo: 'cpa.leadgid.ru' }).errors?.demo).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, repo: 'not-a-url' }).errors?.repo).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, demo: `https://example.com/${'a'.repeat(300)}` }).errors?.demo).toBe(
            'tooLong'
        )
    })

    it('проверяет путь к изображению', () => {
        expect(parseProjectInput({ ...valid, image: 'images/project.svg' }).errors?.image).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, image: 'https://example.com/picture.webp' }).ok).toBe(true)
    })

    it('проверяет стек', () => {
        expect(parseProjectInput({ ...valid, stack: [] }).errors?.stack).toBe('required')
        expect(parseProjectInput({ ...valid, stack: 'Nuxt 3' }).errors?.stack).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, stack: ['Vue', 42] }).errors?.stack).toBe('invalidFormat')
        expect(
            parseProjectInput({
                ...valid,
                stack: Array.from({ length: PROJECT_LIMITS.stack.max + 1 }, (_, index) => `tech-${index}`)
            }).errors?.stack
        ).toBe('tooMany')
        expect(
            parseProjectInput({ ...valid, stack: ['a'.repeat(PROJECT_LIMITS.stack.itemMax + 1)] }).errors?.stack
        ).toBe('tooLong')
    })

    it('проверяет год', () => {
        expect(parseProjectInput({ ...valid, year: PROJECT_LIMITS.year.min - 1 }).errors?.year).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, year: PROJECT_LIMITS.year.max + 1 }).errors?.year).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, year: 2025.5 }).errors?.year).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, year: '2025' }).errors?.year).toBe('invalidFormat')
    })

    it('проверяет флаг публикации', () => {
        expect(parseProjectInput({ ...valid, isPublished: 1 }).errors?.isPublished).toBe('invalidType')
        expect(parseProjectInput({ ...valid, isPublished: false }).ok).toBe(true)
    })

    it('игнорирует лишние поля', () => {
        const result = parseProjectInput({ ...valid, id: 10, sortOrder: 5 })

        expect(result).toEqual({ ok: true, value: valid })
    })

    it('не падает на не-объекте', () => {
        expect(parseProjectInput(null).ok).toBe(false)
        expect(parseProjectInput('проект').ok).toBe(false)
        expect(parseProjectInput([valid]).ok).toBe(false)
    })
})
