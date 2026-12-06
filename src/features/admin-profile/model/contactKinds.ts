import type { FormFieldOption } from '@/shared/ui/admin-form'

/** Виды контактов из enum `contacts.kind` с русскими подписями */
export const CONTACT_KIND_OPTIONS: FormFieldOption[] = [
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Телефон' },
    { value: 'telegram', label: 'Telegram' },
    { value: 'github', label: 'GitHub' },
    { value: 'linkedin', label: 'LinkedIn' }
]
