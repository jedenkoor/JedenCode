import { PROJECT_TYPE_MESSAGE_KEYS } from '@/entities/project/@x/server'
import type { Project, ProjectAdmin, ProjectType } from '@/entities/project/@x/server'
import type { AppLocale } from '@/shared/constants'

/** Строка `projects` в том виде, в каком её возвращает MySQL. */
export type ProjectRow = {
    slug: string
    type: string
    title_en: string
    title_ru: string
    description_en: string
    description_ru: string
    demo: string
    repo: string | null
    image: string
    /** mysql2 отдаёт JSON-колонку и строкой, и уже разобранным массивом */
    stack: unknown
    year: number
}

const PROJECT_TYPES = Object.keys(PROJECT_TYPE_MESSAGE_KEYS) as ProjectType[]

const checkIsProjectType = (value: string): value is ProjectType =>
    (PROJECT_TYPES as string[]).includes(value)

const parseJson = (raw: string): unknown => {
    try {
        return JSON.parse(raw)
    } catch {
        throw new Error('projects.stack is not valid JSON')
    }
}

/** `stack` хранится как JSON-массив строк; битые данные — ошибка, а не пустой список. */
const parseStack = (raw: unknown): string[] => {
    const parsed = typeof raw === 'string' ? parseJson(raw) : raw

    if (!Array.isArray(parsed) || parsed.some(item => typeof item !== 'string')) {
        throw new Error('projects.stack must be a JSON array of strings')
    }

    return parsed
}

export const mapProjectRow = (row: ProjectRow, locale: AppLocale): Project => {
    if (!checkIsProjectType(row.type)) throw new Error(`Unknown project type: ${row.type}`)

    return {
        slug: row.slug,
        title: locale === 'ru' ? row.title_ru : row.title_en,
        description: locale === 'ru' ? row.description_ru : row.description_en,
        demo: row.demo,
        repo: row.repo ?? undefined,
        image: row.image,
        stack: parseStack(row.stack),
        type: row.type,
        year: row.year
    }
}

/** Строка для админки: нужны обе локали, id и флаг публикации. */
export type ProjectAdminRow = ProjectRow & {
    id: number
    is_published: number
}

export const mapProjectRowToAdmin = (row: ProjectAdminRow): ProjectAdmin => {
    if (!checkIsProjectType(row.type)) throw new Error(`Unknown project type: ${row.type}`)

    return {
        id: row.id,
        slug: row.slug,
        type: row.type,
        titleEn: row.title_en,
        titleRu: row.title_ru,
        descriptionEn: row.description_en,
        descriptionRu: row.description_ru,
        demo: row.demo,
        repo: row.repo ?? null,
        image: row.image,
        stack: parseStack(row.stack),
        year: row.year,
        isPublished: Boolean(row.is_published)
    }
}
