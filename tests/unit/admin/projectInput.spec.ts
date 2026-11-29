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

/** Возвращает ошибки и падает тестом, если валидация неожиданно прошла */
const getErrors = (payload: unknown) => {
    const result = parseProjectInput(payload)

    if (result.ok) throw new Error('ожидались ошибки валидации, но данные приняты')

    return result.errors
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
        expect(getErrors({ ...valid, slug: 'a' }).slug).toBe('tooShort')
        expect(getErrors({ ...valid, slug: 'AAA' }).slug).toBe('invalidFormat')
        expect(getErrors({ ...valid, slug: 'with space' }).slug).toBe('invalidFormat')
        expect(getErrors({ ...valid, slug: 'a'.repeat(PROJECT_LIMITS.slug.max + 1) }).slug).toBe('tooLong')
    })

    it('проверяет тип проекта', () => {
        expect(getErrors({ ...valid, type: 'blog' }).type).toBe('invalidType')
    })

    it('проверяет длины и символы заголовков и описаний', () => {
        expect(getErrors({ ...valid, titleRu: 'я' }).titleRu).toBe('tooShort')
        expect(getErrors({ ...valid, titleEn: 'a'.repeat(PROJECT_LIMITS.title.max + 1) }).titleEn).toBe('tooLong')
        expect(getErrors({ ...valid, descriptionEn: 'коротко' }).descriptionEn).toBe('tooShort')
        expect(getErrors({ ...valid, descriptionRu: 'строка описания\u0000' }).descriptionRu).toBe('invalidFormat')
    })

    it('принимает переводы строк в описании', () => {
        expect(parseProjectInput({ ...valid, descriptionRu: 'Первая строка\nВторая строка описания' }).ok).toBe(
            true
        )
    })

    it('проверяет ссылки', () => {
        expect(getErrors({ ...valid, demo: 'cpa.leadgid.ru' }).demo).toBe('invalidFormat')
        expect(getErrors({ ...valid, repo: 'not-a-url' }).repo).toBe('invalidFormat')
        expect(getErrors({ ...valid, demo: `https://example.com/${'a'.repeat(300)}` }).demo).toBe('tooLong')
    })

    it('проверяет путь к изображению', () => {
        expect(getErrors({ ...valid, image: 'images/project.svg' }).image).toBe('invalidFormat')
        expect(parseProjectInput({ ...valid, image: 'https://example.com/picture.webp' }).ok).toBe(true)
    })

    it('проверяет стек', () => {
        expect(getErrors({ ...valid, stack: [] }).stack).toBe('required')
        expect(getErrors({ ...valid, stack: 'Nuxt 3' }).stack).toBe('invalidFormat')
        expect(getErrors({ ...valid, stack: ['Vue', 42] }).stack).toBe('invalidFormat')

        const tooMany = Array.from({ length: PROJECT_LIMITS.stack.max + 1 }, (_, index) => `tech-${index}`)
        expect(getErrors({ ...valid, stack: tooMany }).stack).toBe('tooMany')

        expect(getErrors({ ...valid, stack: ['a'.repeat(PROJECT_LIMITS.stack.itemMax + 1)] }).stack).toBe('tooLong')
    })

    it('проверяет год', () => {
        expect(getErrors({ ...valid, year: PROJECT_LIMITS.year.min - 1 }).year).toBe('invalidFormat')
        expect(getErrors({ ...valid, year: PROJECT_LIMITS.year.max + 1 }).year).toBe('invalidFormat')
        expect(getErrors({ ...valid, year: 2025.5 }).year).toBe('invalidFormat')
        expect(getErrors({ ...valid, year: '2025' }).year).toBe('invalidFormat')
    })

    it('проверяет флаг публикации', () => {
        expect(getErrors({ ...valid, isPublished: 1 }).isPublished).toBe('invalidType')
        expect(parseProjectInput({ ...valid, isPublished: false }).ok).toBe(true)
    })

    it('игнорирует лишние поля', () => {
        expect(parseProjectInput({ ...valid, id: 10, sortOrder: 5 })).toEqual({ ok: true, value: valid })
    })

    it('не падает на не-объекте', () => {
        expect(parseProjectInput(null).ok).toBe(false)
        expect(parseProjectInput('проект').ok).toBe(false)
        expect(parseProjectInput([valid]).ok).toBe(false)
    })
})
