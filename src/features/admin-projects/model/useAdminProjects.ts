import { ref, type Ref } from 'vue'
import { $fetch } from '#imports'
import type { ProjectAdmin } from '@/entities/project'

export type AdminProjectsState = 'loading' | 'ready' | 'error'

/** Список проектов админки: загрузка и удаление. Правка живёт на отдельной странице. */
export function useAdminProjects() {
    const projects: Ref<ProjectAdmin[]> = ref([])
    const state: Ref<AdminProjectsState> = ref('loading')

    const loadProjects = async (): Promise<void> => {
        state.value = 'loading'

        try {
            projects.value = await $fetch<ProjectAdmin[]>('/api/admin/projects')
            state.value = 'ready'
        } catch {
            state.value = 'error'
        }
    }

    const removeProject = async (id: number): Promise<boolean> => {
        try {
            await $fetch(`/api/admin/projects/${id}`, { method: 'DELETE' })
            projects.value = projects.value.filter(project => project.id !== id)

            return true
        } catch {
            return false
        }
    }

    return { projects, state, loadProjects, removeProject }
}
