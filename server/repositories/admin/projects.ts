import type { ResultSetHeader } from 'mysql2'
import type { ProjectAdmin, ProjectType } from '@/entities/project/@x/server'
import { getDbPool } from '../../utils/db'
import { mapProjectRowToAdmin, type ProjectAdminRow } from '../projectMapper'

const SELECT_ADMIN_COLUMNS = `
    id, slug, type, title_en, title_ru, description_en, description_ru,
    demo, repo, image, stack, year, is_published
`

const SELECT_ADMIN_PROJECTS_SQL = `
    SELECT ${SELECT_ADMIN_COLUMNS}
    FROM projects
    ORDER BY sort_order ASC, id ASC
`

const SELECT_ADMIN_PROJECT_SQL = `
    SELECT ${SELECT_ADMIN_COLUMNS}
    FROM projects
    WHERE id = ?
`

const INSERT_PROJECT_SQL = `
    INSERT INTO projects
        (slug, type, title_en, title_ru, description_en, description_ru, demo, repo, image, stack, year, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`

const UPDATE_PROJECT_SQL = `
    UPDATE projects
    SET slug = ?, type = ?, title_en = ?, title_ru = ?, description_en = ?, description_ru = ?,
        demo = ?, repo = ?, image = ?, stack = ?, year = ?, is_published = ?
    WHERE id = ?
`

const DELETE_PROJECT_SQL = 'DELETE FROM projects WHERE id = ?'

const SELECT_PROJECT_ID_BY_SLUG_SQL = 'SELECT id FROM projects WHERE slug = ? LIMIT 1'

/** Данные, которые админка записывает в проект: без id и служебных таймстемпов */
export type ProjectWriteInput = {
    slug: string
    type: ProjectType
    titleEn: string
    titleRu: string
    descriptionEn: string
    descriptionRu: string
    demo: string
    repo: string | null
    image: string
    stack: string[]
    year: number
    isPublished: boolean
}

const toWriteParams = (input: ProjectWriteInput): (string | number | null)[] => [
    input.slug,
    input.type,
    input.titleEn,
    input.titleRu,
    input.descriptionEn,
    input.descriptionRu,
    input.demo,
    input.repo,
    input.image,
    JSON.stringify(input.stack),
    input.year,
    input.isPublished ? 1 : 0
]

/** Все проекты для админки, включая неопубликованные. */
export const listAdminProjects = async (): Promise<ProjectAdmin[]> => {
    const [rows] = await getDbPool().query(SELECT_ADMIN_PROJECTS_SQL)

    return (rows as ProjectAdminRow[]).map(mapProjectRowToAdmin)
}

export const findAdminProjectById = async (id: number): Promise<ProjectAdmin | undefined> => {
    const [rows] = await getDbPool().query(SELECT_ADMIN_PROJECT_SQL, [id])
    const row = (rows as ProjectAdminRow[])[0]

    return row ? mapProjectRowToAdmin(row) : undefined
}

/** Создаёт проект и возвращает его в админском виде */
export const createAdminProject = async (input: ProjectWriteInput): Promise<ProjectAdmin> => {
    const [result] = await getDbPool().execute<ResultSetHeader>(INSERT_PROJECT_SQL, toWriteParams(input))
    const created = await findAdminProjectById(result.insertId)

    if (!created) throw new Error('created project is not readable')

    return created
}

/**
 * Обновляет проект. Возвращает `undefined`, если такого id нет.
 * Результат читаем заново: `affectedRows` в MySQL равно нулю и при сохранении без изменений.
 */
export const updateAdminProject = async (
    id: number,
    input: ProjectWriteInput
): Promise<ProjectAdmin | undefined> => {
    await getDbPool().execute<ResultSetHeader>(UPDATE_PROJECT_SQL, [...toWriteParams(input), id])

    return findAdminProjectById(id)
}

/** Удаляет проект; `false`, если такого id нет */
export const deleteAdminProject = async (id: number): Promise<boolean> => {
    const [result] = await getDbPool().execute<ResultSetHeader>(DELETE_PROJECT_SQL, [id])

    return result.affectedRows > 0
}

/** Занят ли slug другим проектом (для проверки уникальности) */
export const checkIsProjectSlugTaken = async (slug: string, excludeId?: number): Promise<boolean> => {
    const [rows] = await getDbPool().query(SELECT_PROJECT_ID_BY_SLUG_SQL, [slug])
    const row = (rows as { id: number }[])[0]

    if (!row) return false

    return row.id !== excludeId
}
