<template>
    <table class="admin-projects-table">
        <thead>
            <tr>
                <th class="admin-projects-table__head" scope="col">Проект</th>
                <th class="admin-projects-table__head" scope="col">Slug</th>
                <th class="admin-projects-table__head" scope="col">Тип</th>
                <th class="admin-projects-table__head" scope="col">Год</th>
                <th class="admin-projects-table__head" scope="col">Статус</th>
                <th class="admin-projects-table__head" scope="col">
                    <span class="visually-hidden">Действия</span>
                </th>
            </tr>
        </thead>

        <tbody>
            <tr v-for="project in projects" :key="project.id" class="admin-projects-table__row">
                <td class="admin-projects-table__cell">
                    <NuxtLink class="admin-projects-table__link" :to="`/admin/projects/${project.id}`">
                        {{ project.titleRu }}
                    </NuxtLink>
                </td>
                <td class="admin-projects-table__cell admin-projects-table__cell--muted">{{ project.slug }}</td>
                <td class="admin-projects-table__cell">{{ PROJECT_TYPE_LABELS[project.type] }}</td>
                <td class="admin-projects-table__cell">{{ project.year }}</td>
                <td class="admin-projects-table__cell">
                    <span
                        class="admin-projects-table__status"
                        :class="project.isPublished ? 'm-published' : 'm-draft'"
                    >
                        {{ project.isPublished ? 'Опубликован' : 'Черновик' }}
                    </span>
                </td>
                <td class="admin-projects-table__cell admin-projects-table__cell--actions">
                    <button
                        class="admin-projects-table__delete"
                        type="button"
                        :aria-label="`Удалить проект ${project.titleRu}`"
                        @click="emit('delete', project)"
                    >
                        Удалить
                    </button>
                </td>
            </tr>
        </tbody>
    </table>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import type { ProjectAdmin } from '@/entities/project'
import { PROJECT_TYPE_LABELS } from '../model/projectTypes'

defineProps<{
    projects: ProjectAdmin[]
}>()

const emit = defineEmits<{
    delete: [project: ProjectAdmin]
}>()
</script>

<style scoped>
.admin-projects-table {
    width: 100%;
    border-collapse: collapse;
}

.admin-projects-table__head {
    padding: 8px 12px;
    border-bottom: 1px solid var(--secondary-bg, #2c2c33);
    font-size: 13px;
    font-weight: 600;
    text-align: left;
    text-transform: uppercase;
    opacity: 0.7;
}

.admin-projects-table__row {
    border-bottom: 1px solid var(--secondary-bg, #2c2c33);
}

.admin-projects-table__cell {
    padding: 12px;
    vertical-align: middle;

    &--muted {
        font-size: 14px;
        opacity: 0.7;
    }

    &--actions {
        text-align: right;
    }
}

.admin-projects-table__link {
    font-weight: 600;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
        }
    }
}

.admin-projects-table__status {
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 13px;

    &.m-published {
        background-color: var(--accent, #7aedf5);
        color: var(--accent-contrast, #222222);
    }

    &.m-draft {
        border: 1px solid var(--main-text, #fff);
        opacity: 0.7;
    }
}

.admin-projects-table__delete {
    padding: 4px 10px;
    background: none;
    border: 1px solid var(--error-text, #ffb3b3);
    border-radius: 4px;
    color: var(--error-text, #ffb3b3);
    font: inherit;
    font-size: 13px;
    cursor: pointer;

    @media (hover: hover) {
        &:hover {
            background-color: var(--error-text, #ffb3b3);
            color: var(--main-bg, #222222);
        }
    }
}

@media screen and (max-width: 767px) {
    .admin-projects-table__head:nth-child(2),
    .admin-projects-table__cell:nth-child(2),
    .admin-projects-table__head:nth-child(4),
    .admin-projects-table__cell:nth-child(4) {
        display: none;
    }
}
</style>
