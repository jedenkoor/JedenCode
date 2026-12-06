import type { FormFieldOption, FormSchema } from '@/shared/ui/admin-form'
import { PROJECT_TYPE_LABELS } from './projectTypes'
import type { ProjectFormValues } from './useAdminProjectForm'

const PROJECT_TYPE_OPTIONS: FormFieldOption[] = Object.entries(PROJECT_TYPE_LABELS).map(
    ([value, label]) => ({ value, label })
)

/** Поля формы проекта: порядок секций и полей задаётся здесь */
export const PROJECT_FORM_SCHEMA: FormSchema<ProjectFormValues> = [
    {
        title: 'Основное',
        fields: [
            {
                kind: 'text',
                name: 'slug',
                label: 'Slug',
                hint: 'Латиница, цифры и дефис. Используется в ссылках.'
            },
            { kind: 'select', name: 'type', label: 'Тип', options: PROJECT_TYPE_OPTIONS },
            { kind: 'number', name: 'year', label: 'Год', min: 2000, max: 2100 }
        ]
    },
    {
        title: 'Английская версия',
        fields: [
            { kind: 'text', name: 'titleEn', label: 'Заголовок' },
            {
                kind: 'textarea',
                name: 'descriptionEn',
                label: 'Описание',
                rows: 4,
                wide: true
            }
        ]
    },
    {
        title: 'Русская версия',
        fields: [
            { kind: 'text', name: 'titleRu', label: 'Заголовок' },
            {
                kind: 'textarea',
                name: 'descriptionRu',
                label: 'Описание',
                rows: 4,
                wide: true
            }
        ]
    },
    {
        title: 'Ссылки и изображение',
        fields: [
            { kind: 'url', name: 'demo', label: 'Демо' },
            { kind: 'url', name: 'repo', label: 'Репозиторий', hint: 'Можно оставить пустым.' },
            {
                kind: 'text',
                name: 'image',
                label: 'Изображение',
                hint: 'Путь от корня сайта или ссылка.',
                wide: true
            }
        ]
    },
    {
        title: 'Стек',
        fields: [
            {
                kind: 'chips',
                name: 'stack',
                label: 'Технологии',
                hint: 'Добавляйте по одной, Enter тоже добавляет.',
                placeholder: 'Например, Nuxt 3'
            }
        ]
    },
    {
        title: 'Публикация',
        fields: [
            {
                kind: 'switch',
                name: 'isPublished',
                label: 'Публикация',
                onLabel: 'Опубликован на сайте',
                offLabel: 'Черновик, на сайте не виден'
            }
        ]
    }
]
