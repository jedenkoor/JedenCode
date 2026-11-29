import type { AppLocale } from '@/shared/constants'

/** Код типа сайта: подпись берётся из i18n (`projects.card.type.*`). */
type ProjectType = 'ecommerce' | 'corporate' | 'landing' | 'web-service'

/** Текст, переведённый для каждой локали сайта. */
type LocalizedText = Record<AppLocale, string>

type ProjectSource = {
    /** Уникальный идентификатор проекта: slug из БД, годится для ключей списков */
    slug: string
    title: LocalizedText
    description: LocalizedText
    /** Живое демо проекта */
    demo: string
    /** Публичный репозиторий с кодом */
    repo?: string
    image: string
    /** Технологии проекта */
    stack: string[]
    /** Тип сайта — отдельно от стека */
    type: ProjectType
    /** Год создания: по нему карточка показывает год и сортируется */
    year: number
}

/** Проект с текстами уже выбранной локали — форма для компонентов. */
type Project = Omit<ProjectSource, 'title' | 'description'> & {
    title: string
    description: string
}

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

export type { LocalizedText, Project, ProjectAdmin, ProjectSource, ProjectType }
