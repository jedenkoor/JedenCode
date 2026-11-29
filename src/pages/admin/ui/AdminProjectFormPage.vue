<template>
    <div class="container admin-project-form">
        <div class="admin-project-form__head">
            <h1 class="admin-project-form__title">{{ pageTitle }}</h1>

            <NuxtLink class="admin-project-form__back" to="/admin/projects">К списку проектов</NuxtLink>
        </div>

        <p class="admin-project-form__note" role="status">Форма появится на следующем шаге.</p>
    </div>
</template>

<script setup lang="ts">
import { computed, type ComputedRef } from 'vue'
import { useHead, useRoute, useSeoMeta } from '#imports'
import { NuxtLink } from '#components'

const route = useRoute()

const pageTitle: ComputedRef<string> = computed(() =>
    route.name === 'admin-project-new' ? 'Новый проект' : 'Редактирование проекта'
)

useSeoMeta({
    title: 'Проект — админка JedenCode',
    robots: 'noindex'
})

useHead({
    htmlAttrs: { lang: 'ru' }
})
</script>

<style scoped>
.admin-project-form {
    padding-top: 40px;
    padding-bottom: 120px;
}

.admin-project-form__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 24px;
}

.admin-project-form__title {
    margin: 0;
    font-size: 26px;
    font-weight: 600;
}

.admin-project-form__back {
    font-size: 14px;
    opacity: 0.75;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
            opacity: 1;
        }
    }
}

.admin-project-form__note {
    margin: 0;
    opacity: 0.8;
}
</style>
