<template>
    <section class="projects-block">
        <div class="container">
            <h1 class="projects-block__title">{{ t('projects.title') }}</h1>
        </div>

        <ErrorMessage
            v-if="error"
            :text="t('projects.loadError')"
            :retry-label="t('common.retry')"
            @retry="refresh()"
        />

        <LoadingSpinner v-else-if="pending" :text="t('projects.loading')" />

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
import { ErrorMessage } from '@/shared/ui/error-message'
import { LoadingSpinner } from '@/shared/ui/loading-spinner'
import ProjectsList from './ProjectsList.vue'

const { t } = useI18n()
const locale = useAppLocale()

// Локаль фиксируется на момент создания страницы: при смене языка Nuxt
// пересоздаёт компонент, поэтому запрос уходит один раз, без лишнего refetch.
const projectsLocale = locale.value

const { data: projects, error, pending, refresh } = await useCachedAsyncData(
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
