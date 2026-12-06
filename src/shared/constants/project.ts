import type { FormFieldError } from './form'

/** Код ошибки поля проекта: текст подбирает админка */
export type ProjectFieldError = FormFieldError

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

export type ProjectInputErrors = Partial<Record<ProjectInputField, FormFieldError>>
