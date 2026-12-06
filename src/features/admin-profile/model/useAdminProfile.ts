import { ref, type Ref } from 'vue'
import { $fetch } from '#imports'
import type { ProfileAdmin } from '@/entities/profile'
import type { FormFieldErrors } from '@/shared/constants'
import { showToast } from '@/shared/ui/toast'

export type AdminProfileState = 'loading' | 'ready' | 'saving' | 'error'

const PROFILE_URL = '/api/admin/profile'

const createEmptyProfile = (): ProfileAdmin => ({
    fullName: '',
    titleEn: '',
    titleRu: '',
    headlineEn: '',
    headlineRu: '',
    summaryEn: '',
    summaryRu: '',
    locationEn: '',
    locationRu: '',
    experienceYears: 0,
    cvUrlEn: '',
    cvUrlRu: '',
    contacts: [],
    experience: [],
    education: [],
    languages: [],
    skillGroups: []
})

const readApiErrors = (error: unknown): FormFieldErrors | undefined => {
    const data = (error as { data?: { errors?: FormFieldErrors } }).data

    return data?.errors
}

/** Состояние страницы профиля: загрузка, сохранение и ошибки полей */
export function useAdminProfile() {
    const profile: Ref<ProfileAdmin> = ref(createEmptyProfile())
    const errors: Ref<FormFieldErrors> = ref({})
    const state: Ref<AdminProfileState> = ref('loading')

    const loadProfile = async (): Promise<void> => {
        state.value = 'loading'
        errors.value = {}

        try {
            profile.value = await $fetch<ProfileAdmin>(PROFILE_URL)
            state.value = 'ready'
        } catch {
            state.value = 'error'
        }
    }

    /** Снимает ошибку поля и всех его вложенных путей */
    const clearFieldError = (name: string): void => {
        const nextErrors: FormFieldErrors = {}

        for (const [path, error] of Object.entries(errors.value)) {
            if (path === name || path.startsWith(`${name}.`)) continue
            if (error) nextErrors[path] = error
        }

        errors.value = nextErrors
    }

    const save = async (): Promise<boolean> => {
        if (state.value === 'saving') return false

        errors.value = {}
        state.value = 'saving'

        try {
            profile.value = await $fetch<ProfileAdmin>(PROFILE_URL, {
                method: 'PUT',
                body: profile.value
            })
            state.value = 'ready'
            showToast({ title: 'Профиль сохранён' })

            return true
        } catch (error) {
            state.value = 'ready'

            const fieldErrors = readApiErrors(error)

            if (fieldErrors) {
                errors.value = fieldErrors
                showToast({ title: 'Проверьте поля профиля', tone: 'error' })

                return false
            }

            showToast({ title: 'Не удалось сохранить профиль', tone: 'error' })

            return false
        }
    }

    return { profile, errors, state, loadProfile, save, clearFieldError }
}
