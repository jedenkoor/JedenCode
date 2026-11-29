import { PROJECT_TYPE_MESSAGE_KEYS, type ProjectType } from '@/entities/project/@x/server'
import type { ProjectWriteInput } from '../../repositories/admin/projects'

/** Код ошибки поля: текст подставляет админка */
export type ProjectFieldError =
    | 'required'
    | 'tooShort'
    | 'tooLong'
    | 'invalidFormat'
    | 'invalidType'
    | 'tooMany'

export type ProjectInputField =
    | 'slug'
    | 'type'
    | 'titleEn'
    | 'titleRu'
    | 'descriptionEn'
    | 'descriptionRu'
    | 'demo'
    | 'repo'
    | 'image'
    | 'stack'
    | 'year'
    | 'isPublished'

export type ProjectInputErrors = Partial<Record<ProjectInputField, ProjectFieldError>>

export type ProjectInputResult =
    | { ok: true; value: ProjectWriteInput }
    | { ok: false; errors: ProjectInputErrors }

export const PROJECT_LIMITS = {
    slug: { min: 2, max: 120 },
    title: { min: 2, max: 160 },
    description: { min: 10, max: 2000 },
    link: { max: 255 },
    stack: { min: 1, max: 20, itemMax: 30 },
    year: { min: 2000, max: 2100 }
} as const

const SLUG_PATTERN = /^[a-z0-9-]+$/
const URL_PATTERN = /^https?:\/\/[^\s]+$/
const IMAGE_PATH_PATTERN = /^\/[^\s]*$/

/** Управляющие символы, кроме табуляции и переводов строк */
const CONTROL_CHARS_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/

const PROJECT_TYPES = Object.keys(PROJECT_TYPE_MESSAGE_KEYS) as ProjectType[]

const checkIsProjectType = (value: unknown): value is ProjectType =>
    typeof value === 'string' && (PROJECT_TYPES as string[]).includes(value)

const readPayload = (payload: unknown): Record<string, unknown> =>
    typeof payload === 'object' && payload !== null && !Array.isArray(payload)
        ? (payload as Record<string, unknown>)
        : {}

const readString = (payload: Record<string, unknown>, field: string): string => {
    const value = payload[field]

    return typeof value === 'string' ? value.trim() : ''
}

const checkHasControlChars = (value: string): boolean => CONTROL_CHARS_PATTERN.test(value)

const validateText = (
    value: string,
    limits: { readonly min: number; readonly max: number }
): ProjectFieldError | undefined => {
    if (!value) return 'required'
    if (value.length < limits.min) return 'tooShort'
    if (value.length > limits.max) return 'tooLong'
    if (checkHasControlChars(value)) return 'invalidFormat'

    return undefined
}

const validateLink = (value: string, checkIsRequired: boolean): ProjectFieldError | undefined => {
    if (!value) return checkIsRequired ? 'required' : undefined
    if (value.length > PROJECT_LIMITS.link.max) return 'tooLong'
    if (!URL_PATTERN.test(value)) return 'invalidFormat'

    return undefined
}

const validateImage = (value: string): ProjectFieldError | undefined => {
    if (!value) return 'required'
    if (value.length > PROJECT_LIMITS.link.max) return 'tooLong'
    if (!IMAGE_PATH_PATTERN.test(value) && !URL_PATTERN.test(value)) return 'invalidFormat'

    return undefined
}

/** Приводит стек к списку без пустых значений и дублей, сохраняя порядок */
const normalizeStack = (value: unknown): string[] | undefined => {
    if (!Array.isArray(value)) return undefined

    const items = value
        .filter((item): item is string => typeof item === 'string')
        .map(item => item.trim())
        .filter(Boolean)

    if (items.length !== value.length) return undefined

    return [...new Set(items)]
}

const validateStack = (stack: string[]): ProjectFieldError | undefined => {
    if (stack.length < PROJECT_LIMITS.stack.min) return 'required'
    if (stack.length > PROJECT_LIMITS.stack.max) return 'tooMany'

    if (stack.some(item => item.length > PROJECT_LIMITS.stack.itemMax)) return 'tooLong'
    if (stack.some(item => checkHasControlChars(item))) return 'invalidFormat'

    return undefined
}

/**
 * Проверяет тело запроса админки проекта.
 * Не бросает исключений: любой мусор превращается в набор ошибок по полям.
 */
export const parseProjectInput = (payload: unknown): ProjectInputResult => {
    const source = readPayload(payload)
    const errors: ProjectInputErrors = {}

    const slug = readString(source, 'slug')
    const slugError =
        !slug
            ? 'required'
            : slug.length < PROJECT_LIMITS.slug.min
              ? 'tooShort'
              : slug.length > PROJECT_LIMITS.slug.max
                ? 'tooLong'
                : !SLUG_PATTERN.test(slug)
                  ? 'invalidFormat'
                  : undefined
    if (slugError) errors.slug = slugError

    const type = source.type
    if (!checkIsProjectType(type)) errors.type = 'invalidType'

    const titleEn = readString(source, 'titleEn')
    const titleRu = readString(source, 'titleRu')
    const descriptionEn = readString(source, 'descriptionEn')
    const descriptionRu = readString(source, 'descriptionRu')

    const titleEnError = validateText(titleEn, PROJECT_LIMITS.title)
    if (titleEnError) errors.titleEn = titleEnError

    const titleRuError = validateText(titleRu, PROJECT_LIMITS.title)
    if (titleRuError) errors.titleRu = titleRuError

    const descriptionEnError = validateText(descriptionEn, PROJECT_LIMITS.description)
    if (descriptionEnError) errors.descriptionEn = descriptionEnError

    const descriptionRuError = validateText(descriptionRu, PROJECT_LIMITS.description)
    if (descriptionRuError) errors.descriptionRu = descriptionRuError

    const demo = readString(source, 'demo')
    const demoError = validateLink(demo, true)
    if (demoError) errors.demo = demoError

    const repo = readString(source, 'repo')
    const repoError = validateLink(repo, false)
    if (repoError) errors.repo = repoError

    const image = readString(source, 'image')
    const imageError = validateImage(image)
    if (imageError) errors.image = imageError

    const stack = normalizeStack(source.stack)
    if (!stack) {
        errors.stack = 'invalidFormat'
    } else {
        const stackError = validateStack(stack)
        if (stackError) errors.stack = stackError
    }

    const year = source.year
    const checkIsYearValid =
        typeof year === 'number' &&
        Number.isInteger(year) &&
        year >= PROJECT_LIMITS.year.min &&
        year <= PROJECT_LIMITS.year.max
    if (!checkIsYearValid) errors.year = 'invalidFormat'

    const isPublished = source.isPublished
    if (typeof isPublished !== 'boolean') errors.isPublished = 'invalidType'

    if (Object.keys(errors).length) return { ok: false, errors }

    return {
        ok: true,
        value: {
            slug,
            type: type as ProjectType,
            titleEn,
            titleRu,
            descriptionEn,
            descriptionRu,
            demo,
            repo: repo || null,
            image,
            stack: stack as string[],
            year: year as number,
            isPublished: isPublished as boolean
        }
    }
}
