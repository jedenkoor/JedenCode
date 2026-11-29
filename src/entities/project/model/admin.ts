import type { ProjectType } from './types'

/**
 * Проект в том виде, в каком его редактирует админка:
 * обе локали сразу, идентификатор и флаг публикации.
 */
type ProjectAdmin = {
    id: number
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

export type { ProjectAdmin }
