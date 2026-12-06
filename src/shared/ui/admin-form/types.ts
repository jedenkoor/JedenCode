export type FormFieldOption = {
    value: string
    label: string
}

export type FormFieldChange = {
    name: string
    value: unknown
}

type BaseFormField<T extends object> = {
    name: Extract<keyof T, string>
    label: string
    hint?: string
    wide?: boolean
    disabled?: boolean
}

export type TextFormField<T extends object> = BaseFormField<T> & {
    kind: 'text' | 'url'
    placeholder?: string
}

export type TextareaFormField<T extends object> = BaseFormField<T> & {
    kind: 'textarea'
    rows?: number
    placeholder?: string
}

export type NumberFormField<T extends object> = BaseFormField<T> & {
    kind: 'number'
    /** `string` — как у нативного input, `number` — число для моделей вроде лет опыта */
    valueMode?: 'string' | 'number'
    min?: number
    max?: number
    placeholder?: string
}

export type SelectFormField<T extends object> = BaseFormField<T> & {
    kind: 'select'
    options: FormFieldOption[]
    placeholder?: string
}

export type SwitchFormField<T extends object> = BaseFormField<T> & {
    kind: 'switch'
    onLabel: string
    offLabel: string
}

export type ChipsFormField<T extends object> = BaseFormField<T> & {
    kind: 'chips'
    placeholder?: string
    addLabel?: string
}

/** Поля элемента не типизируются по имени: элемент описан как обычная запись */
export type RepeatableFormField<T extends object> = BaseFormField<T> & {
    kind: 'repeatable'
    fields: FormField<Record<string, unknown>>[]
    createItem: () => Record<string, unknown>
    itemLabel: string
    addLabel?: string
    removeLabel?: string
    emptyText?: string
}

export type FormField<T extends object> =
    | TextFormField<T>
    | TextareaFormField<T>
    | NumberFormField<T>
    | SelectFormField<T>
    | SwitchFormField<T>
    | ChipsFormField<T>
    | RepeatableFormField<T>

export type FormSection<T extends object> = {
    title: string
    fields: FormField<T>[]
}

export type FormSchema<T extends object> = FormSection<T>[]
