import type { Project } from '@/entities/project/model/types'
import type { AppLocale } from '@/shared/constants'
import { getDbPool } from '../utils/db'
import { mapProjectRow, type ProjectRow } from './projectMapper'

const SELECT_PROJECTS_SQL = `
    SELECT slug, type, title_en, title_ru, description_en, description_ru, demo, repo, image, stack, year
    FROM projects
    WHERE is_published = 1
    ORDER BY sort_order ASC, id ASC
`

/** Опубликованные проекты, уже локализованные под запрошенный язык. */
export const listProjects = async (locale: AppLocale): Promise<Project[]> => {
    const [rows] = await getDbPool().query(SELECT_PROJECTS_SQL)

    return (rows as ProjectRow[]).map(row => mapProjectRow(row, locale))
}
