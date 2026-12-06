import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { PROJECT_LIMITS, parseProjectInput } from '../../../server/utils/admin/projectInput'

const TITLE_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,-'
const SLUG_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789-'

const safeText = (minLength: number, maxLength: number) =>
    fc
        .array(fc.constantFrom(...TITLE_CHARS), { minLength, maxLength })
        .map(chars => chars.join(''))

const safeSlug = () =>
    fc
        .array(fc.constantFrom(...SLUG_CHARS), {
            minLength: PROJECT_LIMITS.slug.min,
            maxLength: PROJECT_LIMITS.slug.max
        })
        .map(chars => chars.join(''))

const STACK_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-'

const stackItem = fc
    .array(fc.constantFrom(...STACK_CHARS), {
        minLength: 1,
        maxLength: PROJECT_LIMITS.stack.itemMax
    })
    .map(chars => chars.join(''))

const projectArb = fc.record({
    slug: safeSlug(),
    type: fc.constantFrom('ecommerce', 'corporate', 'landing', 'web-service'),
    titleEn: safeText(PROJECT_LIMITS.title.min, PROJECT_LIMITS.title.max),
    titleRu: safeText(PROJECT_LIMITS.title.min, PROJECT_LIMITS.title.max),
    descriptionEn: safeText(PROJECT_LIMITS.description.min, PROJECT_LIMITS.description.max),
    descriptionRu: safeText(PROJECT_LIMITS.description.min, PROJECT_LIMITS.description.max),
    demo: fc.constant('https://example.com/'),
    repo: fc.constantFrom('', 'https://github.com/example'),
    image: fc.constantFrom('/images/projects/example.svg', 'https://example.com/image.png'),
    stack: fc.array(stackItem, {
        minLength: PROJECT_LIMITS.stack.min,
        maxLength: PROJECT_LIMITS.stack.max
    }),
    year: fc.integer({ min: PROJECT_LIMITS.year.min, max: PROJECT_LIMITS.year.max }),
    isPublished: fc.boolean()
})

describe('parseProjectInput: инварианты', () => {
    it('принимает любой сгенерированный валидный проект', () => {
        fc.assert(
            fc.property(projectArb, project => {
                const result = parseProjectInput(project)

                expect(result.ok).toBe(true)
                if (!result.ok) return

                expect(result.value.slug).toBe(project.slug)
                expect(result.value.type).toBe(project.type)
                expect(result.value.stack).toEqual([...new Set(project.stack)])
                expect(result.value.year).toBe(project.year)
                expect(result.value.isPublished).toBe(project.isPublished)
                expect(result.value.repo).toBe(project.repo || null)
            })
        )
    })

    it('не бросает на произвольном входе и соблюдает контракт результата', () => {
        fc.assert(
            fc.property(fc.anything(), payload => {
                const result = parseProjectInput(payload)

                if (!result.ok) {
                    expect(Object.keys(result.errors).length).toBeGreaterThan(0)

                    return
                }

                expect(result.value.slug).toMatch(/^[a-z0-9-]+$/)
                expect(result.value.slug.length).toBeGreaterThanOrEqual(PROJECT_LIMITS.slug.min)
                expect(result.value.slug.length).toBeLessThanOrEqual(PROJECT_LIMITS.slug.max)

                expect(result.value.stack.length).toBeGreaterThanOrEqual(PROJECT_LIMITS.stack.min)
                expect(result.value.stack.length).toBeLessThanOrEqual(PROJECT_LIMITS.stack.max)
                expect(result.value.stack.length).toBe(new Set(result.value.stack).size)

                expect(result.value.year).toBeGreaterThanOrEqual(PROJECT_LIMITS.year.min)
                expect(result.value.year).toBeLessThanOrEqual(PROJECT_LIMITS.year.max)
                expect(typeof result.value.isPublished).toBe('boolean')

                if (result.value.repo !== null) {
                    expect(result.value.repo).toMatch(/^https?:\/\/[^\s]+$/)
                }
            })
        )
    })
})
