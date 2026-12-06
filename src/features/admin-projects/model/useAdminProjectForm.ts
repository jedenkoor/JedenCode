import { ref, type Ref } from 'vue'
import { $fetch, navigateTo } from '#imports'
import type { ProjectAdmin, ProjectType } from '@/entities/project'
import { showToast } from '@/shared/ui/toast'
import type { ProjectFieldError, ProjectInputErrors, ProjectInputField } from '@/shared/constants'

export type ProjectFormValues = {
    slug: string
    type: ProjectType
    titleEn: string
    titleRu: string
    descriptionEn: string
    descriptionRu: string
    demo: string
    repo: string
    image: string
    stack: string[]
    year: string
    isPublished: boolean
}

export type AdminProjectFormState = 'loading' | 'ready' | 'saving' | 'notFound' | 'error'

const PROJECTS_URL = '/api/admin/projects'
const ADMIN_PROJECTS_URL = '/admin/projects'

const createEmptyForm = (): ProjectFormValues => ({
    slug: '',
    type: 'corporate',
    titleEn: '',
    titleRu: '',
    descriptionEn: '',
    descriptionRu: '',
    demo: '',
    repo: '',
    image: '',
    stack: [],
    year: String(new Date().getFullYear()),
    isPublished: false
})

const mapProjectToForm = (project: ProjectAdmin): ProjectFormValues => ({
    slug: project.slug,
    type: project.type,
    titleEn: project.titleEn,
    titleRu: project.titleRu,
    descriptionEn: project.descriptionEn,
    descriptionRu: project.descriptionRu,
    demo: project.demo,
    repo: project.repo ?? '',
    image: project.image,
    stack: [...project.stack],
    year: String(project.year),
    isPublished: project.isPublished
})

const readApiError = (error: unknown): { errors?: ProjectInputErrors; code?: string } => {
    const data = (error as { data?: { errors?: ProjectInputErrors; error?: string } }).data

    return { errors: data?.errors, code: data?.error }
}

/** Состояние формы проекта: загрузка при правке и сохранение */
export function useAdminProjectForm(projectId: number | null) {
    const form: Ref<ProjectFormValues> = ref(createEmptyForm())
    const errors: Ref<ProjectInputErrors> = ref({})
    const state: Ref<AdminProjectFormState> = ref(projectId ? 'loading' : 'ready')

    const setFieldError = (field: keyof ProjectInputErrors, error: ProjectFieldError): void => {
        errors.value = { ...errors.value, [field]: error }
    }

    /** Убирает ошибку поля, как только пользователь начал его править */
    const clearFieldError = (field: ProjectInputField): void => {
        if (!errors.value[field]) return

        const nextErrors = { ...errors.value }

        delete nextErrors[field]
        errors.value = nextErrors
    }

    const loadProject = async (): Promise<void> => {
        if (!projectId) return

        state.value = 'loading'

        try {
            const project = await $fetch<ProjectAdmin>(`${PROJECTS_URL}/${projectId}`)

            form.value = mapProjectToForm(project)
            state.value = 'ready'
        } catch (error) {
            const { code } = readApiError(error)

            state.value = code === 'notFound' ? 'notFound' : 'error'
        }
    }

    const save = async (): Promise<boolean> => {
        if (state.value === 'saving') return false

        errors.value = {}
        state.value = 'saving'

        const payload = {
            ...form.value,
            year: form.value.year ? Number(form.value.year) : null
        }

        try {
            if (projectId) {
                await $fetch(`${PROJECTS_URL}/${projectId}`, { method: 'PUT', body: payload })
            } else {
                await $fetch(PROJECTS_URL, { method: 'POST', body: payload })
            }

            showToast({
                title: projectId ? 'Проект сохранён' : 'Проект создан',
                description: form.value.titleRu
            })

            await navigateTo(ADMIN_PROJECTS_URL)

            return true
        } catch (error) {
            const { errors: fieldErrors, code } = readApiError(error)

            state.value = 'ready'

            if (fieldErrors) {
                errors.value = fieldErrors

                return false
            }

            if (code === 'slugTaken') {
                setFieldError('slug', 'invalidFormat')
                showToast({ title: 'Такой slug уже занят', tone: 'error' })

                return false
            }

            showToast({ title: 'Не удалось сохранить проект', tone: 'error' })

            return false
        }
    }

    return { form, errors, state, loadProject, save, clearFieldError }
}
