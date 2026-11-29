<template>
    <div class="container admin-projects">
        <div class="admin-projects__head">
            <h1 class="admin-projects__title">Проекты</h1>

            <div class="admin-projects__actions">
                <NuxtLink class="admin-projects__create" to="/admin/projects/new">Создать проект</NuxtLink>
                <NuxtLink class="admin-projects__back" to="/admin">Назад в панель</NuxtLink>
            </div>
        </div>

        <p v-if="state === 'loading'" class="admin-projects__note" role="status">Загружаем проекты…</p>

        <div v-else-if="state === 'error'" class="admin-projects__error" role="alert">
            <p class="admin-projects__note">Не удалось загрузить проекты.</p>
            <button class="admin-projects__retry" type="button" @click="loadProjects">Повторить</button>
        </div>

        <p v-else-if="!projects.length" class="admin-projects__note">Проектов пока нет.</p>

        <AdminProjectsTable v-else :projects="projects" @delete="askDelete" />

        <ModalDialog
            :open="Boolean(projectToDelete)"
            title="Удалить проект?"
            :description="deleteDescription"
            @update:open="value => (value ? undefined : cancelDelete())"
        >
            <div class="admin-projects__dialog-actions">
                <button
                    class="admin-projects__confirm"
                    type="button"
                    :disabled="isDeleting"
                    @click="confirmDelete"
                >
                    {{ isDeleting ? 'Удаляем…' : 'Удалить' }}
                </button>

                <button class="admin-projects__cancel" type="button" :disabled="isDeleting" @click="cancelDelete">
                    Отмена
                </button>
            </div>
        </ModalDialog>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, type ComputedRef, type Ref } from 'vue'
import { useHead, useSeoMeta } from '#imports'
import { NuxtLink } from '#components'
import type { ProjectAdmin } from '@/entities/project'
import { useAdminProjects, AdminProjectsTable } from '@/features/admin-projects'
import { ModalDialog } from '@/shared/ui/modal'
import { showToast } from '@/shared/ui/toast'

const { projects, state, loadProjects, removeProject } = useAdminProjects()

const projectToDelete: Ref<ProjectAdmin | null> = ref(null)
const isDeleting = ref<boolean>(false)

const deleteDescription: ComputedRef<string> = computed(() =>
    projectToDelete.value
        ? `Проект «${projectToDelete.value.titleRu}» будет удалён без возможности восстановления.`
        : ''
)

const askDelete = (project: ProjectAdmin): void => {
    projectToDelete.value = project
}

const cancelDelete = (): void => {
    if (isDeleting.value) return

    projectToDelete.value = null
}

const confirmDelete = async (): Promise<void> => {
    const project = projectToDelete.value

    if (!project) return

    isDeleting.value = true
    const removed = await removeProject(project.id)
    isDeleting.value = false
    projectToDelete.value = null

    if (removed) {
        showToast({ title: 'Проект удалён', description: project.titleRu })
    } else {
        showToast({ title: 'Не удалось удалить проект', description: project.titleRu, tone: 'error' })
    }
}

onMounted(loadProjects)

useSeoMeta({
    title: 'Проекты — админка JedenCode',
    robots: 'noindex'
})

useHead({
    htmlAttrs: { lang: 'ru' }
})
</script>

<style scoped>
.admin-projects {
    padding-top: 40px;
    padding-bottom: 120px;
}

.admin-projects__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 24px;
}

.admin-projects__title {
    margin: 0;
    font-size: 26px;
    font-weight: 600;
}

.admin-projects__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
}

.admin-projects__create {
    padding: 8px 18px;
    background-color: var(--accent, #7aedf5);
    border-radius: 5px;
    color: var(--accent-contrast, #222222);
    font-weight: 600;
    text-decoration: none;

    @media (hover: hover) {
        &:hover {
            opacity: 0.85;
        }
    }
}

.admin-projects__back {
    font-size: 14px;
    opacity: 0.75;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
            opacity: 1;
        }
    }
}

.admin-projects__note {
    margin: 0;
    opacity: 0.8;
}

.admin-projects__error {
    display: grid;
    justify-items: start;
    gap: 12px;
}

.admin-projects__retry {
    padding: 6px 14px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 4px;
    color: var(--main-text, #fff);
    font: inherit;
    font-size: 14px;
    cursor: pointer;
}

.admin-projects__dialog-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.admin-projects__confirm {
    padding: 8px 18px;
    background-color: var(--error-text, #ffb3b3);
    border: none;
    border-radius: 5px;
    color: var(--main-bg, #222222);
    font: inherit;
    font-weight: 600;
    cursor: pointer;

    &:disabled {
        cursor: default;
        opacity: 0.6;
    }
}

.admin-projects__cancel {
    padding: 8px 18px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 5px;
    color: var(--main-text, #fff);
    font: inherit;
    cursor: pointer;
}
</style>
