export const checkIsFormRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value)

export const checkIsFormRecordList = (value: unknown): value is Record<string, unknown>[] =>
    Array.isArray(value) && value.every(checkIsFormRecord)

export const readFormStringList = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

export const joinFormFieldPath = (prefix: string, name: string): string =>
    prefix ? `${prefix}.${name}` : name

const toKebabCase = (value: string): string =>
    value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

export const createFormFieldId = (idPrefix: string, fieldPath: string): string =>
    `${idPrefix}-${toKebabCase(fieldPath.replaceAll('.', '-'))}`
