import type { ProfileAdmin } from '@/entities/profile'
import type { FormSchema, FormSection } from '@/shared/ui/admin-form'
import { CONTACT_KIND_OPTIONS } from './contactKinds'

const MAIN_SECTION: FormSection<ProfileAdmin> = {
    title: 'Основное',
    fields: [
        { kind: 'text', name: 'fullName', label: 'Полное имя', hint: 'Как на сайте.' },
        { kind: 'text', name: 'titleEn', label: 'Должность (EN)' },
        { kind: 'text', name: 'titleRu', label: 'Должность (RU)' },
        { kind: 'text', name: 'headlineEn', label: 'Краткое описание (EN)' },
        { kind: 'text', name: 'headlineRu', label: 'Краткое описание (RU)' },
        { kind: 'textarea', name: 'summaryEn', label: 'О себе (EN)', rows: 5, wide: true },
        { kind: 'textarea', name: 'summaryRu', label: 'О себе (RU)', rows: 5, wide: true },
        { kind: 'text', name: 'locationEn', label: 'Локация (EN)' },
        { kind: 'text', name: 'locationRu', label: 'Локация (RU)' },
        {
            kind: 'number',
            name: 'experienceYears',
            label: 'Лет опыта',
            valueMode: 'number',
            min: 0,
            max: 80
        },
        {
            kind: 'text',
            name: 'cvUrlEn',
            label: 'CV (EN)',
            hint: 'Путь от корня сайта или ссылка на PDF.'
        },
        {
            kind: 'text',
            name: 'cvUrlRu',
            label: 'CV (RU)',
            hint: 'Путь от корня сайта или ссылка на PDF.'
        }
    ]
}

const CONTACTS_SECTION: FormSection<ProfileAdmin> = {
    title: 'Контакты',
    fields: [
        {
            kind: 'repeatable',
            name: 'contacts',
            label: 'Контакты',
            hint: 'Порядок меняется стрелками у каждого контакта.',
            wide: true,
            itemLabel: 'Контакт',
            addLabel: 'Добавить контакт',
            removeLabel: 'Удалить контакт',
            emptyText: 'Контактов пока нет.',
            fields: [
                { kind: 'select', name: 'kind', label: 'Вид', options: CONTACT_KIND_OPTIONS },
                { kind: 'text', name: 'label', label: 'Подпись' },
                {
                    kind: 'text',
                    name: 'href',
                    label: 'Ссылка',
                    hint: 'Email — mailto:, телефон — tel:, остальные — https://.'
                },
                {
                    kind: 'switch',
                    name: 'isExternal',
                    label: 'Внешняя ссылка',
                    onLabel: 'Открывать как внешнюю',
                    offLabel: 'Внутренняя ссылка'
                }
            ],
            createItem: () => ({ kind: 'email', label: '', href: '', isExternal: false })
        }
    ]
}

const EXPERIENCE_SECTION: FormSection<ProfileAdmin> = {
    title: 'Опыт',
    fields: [
        {
            kind: 'repeatable',
            name: 'experience',
            label: 'Опыт работы',
            wide: true,
            itemLabel: 'Место работы',
            addLabel: 'Добавить опыт',
            removeLabel: 'Удалить опыт',
            emptyText: 'Опыта пока нет.',
            fields: [
                { kind: 'text', name: 'company', label: 'Компания' },
                { kind: 'text', name: 'role', label: 'Должность' },
                {
                    kind: 'text',
                    name: 'descriptorEn',
                    label: 'Описание компании (EN)',
                    hint: 'Можно оставить пустым.'
                },
                {
                    kind: 'text',
                    name: 'descriptorRu',
                    label: 'Описание компании (RU)',
                    hint: 'Можно оставить пустым.'
                },
                { kind: 'text', name: 'periodEn', label: 'Период (EN)' },
                { kind: 'text', name: 'periodRu', label: 'Период (RU)' },
                {
                    kind: 'repeatable',
                    name: 'links',
                    label: 'Ссылки',
                    wide: true,
                    itemLabel: 'Ссылка',
                    addLabel: 'Добавить ссылку',
                    removeLabel: 'Удалить ссылку',
                    emptyText: 'Ссылок нет.',
                    fields: [
                        { kind: 'text', name: 'label', label: 'Подпись' },
                        { kind: 'url', name: 'href', label: 'Адрес' }
                    ],
                    createItem: () => ({ label: '', href: '' })
                },
                {
                    kind: 'repeatable',
                    name: 'achievements',
                    label: 'Достижения',
                    wide: true,
                    itemLabel: 'Достижение',
                    addLabel: 'Добавить достижение',
                    removeLabel: 'Удалить достижение',
                    emptyText: 'Достижений нет.',
                    fields: [
                        {
                            kind: 'textarea',
                            name: 'textEn',
                            label: 'Текст (EN)',
                            rows: 3,
                            wide: true
                        },
                        {
                            kind: 'textarea',
                            name: 'textRu',
                            label: 'Текст (RU)',
                            rows: 3,
                            wide: true
                        }
                    ],
                    createItem: () => ({ textEn: '', textRu: '' })
                }
            ],
            createItem: () => ({
                company: '',
                descriptorEn: '',
                descriptorRu: '',
                role: '',
                periodEn: '',
                periodRu: '',
                isPublished: true,
                links: [],
                achievements: []
            })
        }
    ]
}

const EDUCATION_SECTION: FormSection<ProfileAdmin> = {
    title: 'Образование',
    fields: [
        {
            kind: 'repeatable',
            name: 'education',
            label: 'Образование',
            wide: true,
            itemLabel: 'Образование',
            addLabel: 'Добавить образование',
            removeLabel: 'Удалить образование',
            emptyText: 'Образования пока нет.',
            fields: [
                { kind: 'text', name: 'degreeEn', label: 'Степень (EN)' },
                { kind: 'text', name: 'degreeRu', label: 'Степень (RU)' },
                { kind: 'text', name: 'institutionEn', label: 'Учебное заведение (EN)' },
                { kind: 'text', name: 'institutionRu', label: 'Учебное заведение (RU)' },
                { kind: 'text', name: 'periodEn', label: 'Период (EN)' },
                { kind: 'text', name: 'periodRu', label: 'Период (RU)' }
            ],
            createItem: () => ({
                degreeEn: '',
                degreeRu: '',
                institutionEn: '',
                institutionRu: '',
                periodEn: '',
                periodRu: ''
            })
        }
    ]
}

const LANGUAGES_SECTION: FormSection<ProfileAdmin> = {
    title: 'Языки',
    fields: [
        {
            kind: 'repeatable',
            name: 'languages',
            label: 'Языки',
            wide: true,
            itemLabel: 'Язык',
            addLabel: 'Добавить язык',
            removeLabel: 'Удалить язык',
            emptyText: 'Языков пока нет.',
            fields: [
                { kind: 'text', name: 'languageEn', label: 'Язык (EN)' },
                { kind: 'text', name: 'languageRu', label: 'Язык (RU)' },
                { kind: 'text', name: 'levelEn', label: 'Уровень (EN)' },
                { kind: 'text', name: 'levelRu', label: 'Уровень (RU)' }
            ],
            createItem: () => ({
                languageEn: '',
                languageRu: '',
                levelEn: '',
                levelRu: ''
            })
        }
    ]
}

const SKILLS_SECTION: FormSection<ProfileAdmin> = {
    title: 'Навыки',
    fields: [
        {
            kind: 'repeatable',
            name: 'skillGroups',
            label: 'Группы навыков',
            wide: true,
            itemLabel: 'Группа',
            addLabel: 'Добавить группу',
            removeLabel: 'Удалить группу',
            emptyText: 'Групп пока нет.',
            fields: [
                { kind: 'text', name: 'titleEn', label: 'Название (EN)' },
                { kind: 'text', name: 'titleRu', label: 'Название (RU)' },
                {
                    kind: 'repeatable',
                    name: 'skills',
                    label: 'Навыки',
                    wide: true,
                    itemLabel: 'Навык',
                    addLabel: 'Добавить навык',
                    removeLabel: 'Удалить навык',
                    emptyText: 'Навыков нет.',
                    fields: [
                        { kind: 'text', name: 'textEn', label: 'Навык (EN)' },
                        { kind: 'text', name: 'textRu', label: 'Навык (RU)' }
                    ],
                    createItem: () => ({ textEn: '', textRu: '' })
                }
            ],
            createItem: () => ({ titleEn: '', titleRu: '', skills: [] })
        }
    ]
}

export type ProfileTabValue =
    | 'main'
    | 'contacts'
    | 'experience'
    | 'education'
    | 'languages'
    | 'skills'

export type ProfileTab = {
    value: ProfileTabValue
    label: string
    section: FormSection<ProfileAdmin>
    errorPrefix: string | null
}

export const PROFILE_TABS: ProfileTab[] = [
    { value: 'main', label: 'Основное', section: MAIN_SECTION, errorPrefix: null },
    { value: 'contacts', label: 'Контакты', section: CONTACTS_SECTION, errorPrefix: 'contacts' },
    { value: 'experience', label: 'Опыт', section: EXPERIENCE_SECTION, errorPrefix: 'experience' },
    { value: 'education', label: 'Образование', section: EDUCATION_SECTION, errorPrefix: 'education' },
    { value: 'languages', label: 'Языки', section: LANGUAGES_SECTION, errorPrefix: 'languages' },
    { value: 'skills', label: 'Навыки', section: SKILLS_SECTION, errorPrefix: 'skillGroups' }
]

export const PROFILE_FORM_SCHEMA: FormSchema<ProfileAdmin> = PROFILE_TABS.map(tab => tab.section)
