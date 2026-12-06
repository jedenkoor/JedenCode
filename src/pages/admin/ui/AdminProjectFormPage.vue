<template>
    <div class="container admin-project-page">
        <div class="admin-project-page__head">
            <h1 class="admin-project-page__title">{{ pageTitle }}</h1>

            <NuxtLink class="admin-project-page__back" to="/admin/projects">К списку проектов</NuxtLink>
        </div>

        <p v-if="checkIsInvalidId" class="admin-project-page__note">Проект не найден.</p>

        <p v-else-if="state === 'loading'" class="admin-project-page__note" role="status">Загружаем проект…</p>

        <p v-else-if="state === 'notFound'" class="admin-project-page__note">Проект не найден.</p>

        <div v-else-if="state === 'error'" class="admin-project-page__error" role="alert">
            <p class="admin-project-page__note">Не удалось загрузить проект.</p>
            <button class="admin-project-page__retry" type="button" @click="loadProject">
                Повторить
            </button>
        </div>

        <AdminProjectForm
            v-else
            v-model="form"
            :errors="errors"
            :state="state"
            @change="clearFieldError"
            @submit="save"
            @cancel="cancel"
        />
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, type ComputedRef } from 'vue'
import { navigateTo, useHead, useRoute, useSeoMeta } from '#imports'
import { NuxtLink } from '#components'
import { AdminProjectForm, useAdminProjectForm } from '@/features/admin-projects'

const ADMIN_PROJECTS_URL = '/admin/projects'

const route = useRoute()

const projectId: ComputedRef<number | null> = computed(() => {
    const raw = route.params.id
    const value = Number(Array.isArray(raw) ? raw[0] : raw)

    return Number.isInteger(value) && value > 0 ? value : null
})

const checkIsEditRoute: ComputedRef<boolean> = computed(() => route.name === 'admin-project-edit')
const checkIsInvalidId: ComputedRef<boolean> = computed(() => checkIsEditRoute.value && !projectId.value)

const pageTitle: ComputedRef<string> = computed(() =>
    checkIsEditRoute.value ? 'Редактирование проекта' : 'Новый проект'
)

const { form, errors, state, loadProject, save, clearFieldError } = useAdminProjectForm(projectId.value)

const cancel = async (): Promise<void> => {
    await navigateTo(ADMIN_PROJECTS_URL)
}

onMounted(() => {
    if (projectId.value) void loadProject()
})

useSeoMeta({
    title: 'Проект — админка JedenCode',
    robots: 'noindex'
})

useHead({
    htmlAttrs: { lang: 'ru' }
})
</script>

<style scoped>
.admin-project-page {
    max-width: 900px;
    padding-top: 40px;
    padding-bottom: 120px;
}

.admin-project-page__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 28px;
}

.admin-project-page__title {
    margin: 0;
    font-size: 26px;
    font-weight: 600;
}

.admin-project-page__back {
    font-size: 14px;
    opacity: 0.75;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
            opacity: 1;
        }
    }
}

.admin-project-page__note {
    margin: 0;
    opacity: 0.8;
}

.admin-project-page__error {
    display: grid;
    justify-items: start;
    gap: 12px;
}

.admin-project-page__retry {
    padding: 6px 14px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 4px;
    color: var(--main-text, #fff);
    font: inherit;
    font-size: 14px;
    cursor: pointer;

    @media (hover: hover) {
        &:hover {
            border-color: var(--accent-text, #7aedf5);
            color: var(--accent-text, #7aedf5);
        }
    }
}
</style>
