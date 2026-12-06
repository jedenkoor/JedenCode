import type { FormFieldError } from '@/shared/constants'

export const FORM_FIELD_ERROR_TEXTS: Record<FormFieldError, string> = {
    required: 'Обязательное поле',
    tooShort: 'Слишком коротко',
    tooLong: 'Слишком длинно',
    invalidFormat: 'Неверный формат',
    invalidType: 'Неверное значение',
    tooMany: 'Слишком много значений'
}
