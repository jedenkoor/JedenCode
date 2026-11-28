<template>
    <section class="projects-block">
        <div class="container">
            <h1 class="projects-block__title">{{ t('projects.title') }}</h1>
        </div>

        <p v-if="error" class="projects-block__error">{{ t('projects.loadError') }}</p>

        <div v-else-if="pending" class="projects-block__loader" role="status" aria-live="polite">
            <span class="projects-block__spinner" aria-hidden="true"></span>
            <span class="visually-hidden">{{ t('projects.loading') }}</span>
        </div>

        <template v-else>
            <ProjectsFilter v-model:filters="filters" v-model:sort="sort" :stacks="stacks" />

            <ProjectsList :filteredProjects="filteredProjects" />
        </template>
    </section>
</template>

<script setup lang="ts">
import { $fetch, useI18n } from '#imports'
import { ProjectsFilter, useProjectsFilter } from '@/features/projects-filter'
import type { Project } from '@/entities/project'
import { useAppLocale, useCachedAsyncData } from '@/shared/composables'
import ProjectsList from './ProjectsList.vue'

const { t } = useI18n()
const locale = useAppLocale()

// Локаль фиксируется на момент создания страницы: при смене языка Nuxt
// пересоздаёт компонент, поэтому запрос уходит один раз, без лишнего refetch.
const projectsLocale = locale.value

const { data: projects, error, pending } = await useCachedAsyncData(
    `projects-${projectsLocale}`,
    () => $fetch<Project[]>('/api/projects', { query: { locale: projectsLocale } }),
    { default: () => [] }
)

const { filters, sort, stacks, filteredProjects } = useProjectsFilter(projects, locale)
</script>

<style scoped>
.projects-block {
    margin-bottom: 120px;
    padding-top: 30px;
    overflow: hidden;
}

.projects-block__title {
    margin-top: 0;
    margin-bottom: 30px;
    font-weight: 600;
    font-size: 30px;
    transition: color 0.2s;
}

.projects-block__error {
    max-width: 420px;
    margin: 80px auto;
    font-size: 18px;
    text-align: center;
}

.projects-block__loader {
    display: flex;
    justify-content: center;
    margin: 80px 0;
}

.projects-block__spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--accent-text, #7aedf5);
    border-top-color: transparent;
    border-radius: 50%;
    animation: projects-spin 0.8s linear infinite;
}

@keyframes projects-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .projects-block__spinner {
        animation-duration: 2s;
    }
}

@media screen and (max-width: 1200px) {
    .projects-block {
        margin-bottom: 100px;
    }
}

@media screen and (max-width: 1023px) {
    .projects-block {
        margin-bottom: 80px;
    }
}
</style>
