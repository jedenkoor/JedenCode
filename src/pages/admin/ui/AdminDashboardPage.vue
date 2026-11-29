<template>
    <div class="container admin-panel">
        <div class="admin-panel__head">
            <h1 class="admin-panel__title">Панель управления</h1>

            <button class="admin-panel__logout" type="button" @click="logout">Выйти</button>
        </div>

        <p class="admin-panel__text">Вы вошли как администратор.</p>

        <ul class="admin-panel__sections">
            <li class="admin-panel__section">
                <NuxtLink class="admin-panel__section-link" to="/admin/projects">Проекты</NuxtLink>
            </li>
            <li class="admin-panel__section">
                <span class="admin-panel__section-title">Профиль и опыт</span>
                <span class="admin-panel__section-note">появится позже</span>
            </li>
        </ul>
    </div>
</template>

<script setup lang="ts">
import { useHead, useSeoMeta } from '#imports'
import { NuxtLink } from '#components'
import { useAdminAuth } from '@/features/admin-auth'

const { logout } = useAdminAuth()

useSeoMeta({
    title: 'Админка — JedenCode',
    robots: 'noindex'
})

useHead({
    htmlAttrs: { lang: 'ru' }
})
</script>

<style scoped>
.admin-panel {
    padding-top: 60px;
    padding-bottom: 120px;
}

.admin-panel__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 12px;
}

.admin-panel__title {
    margin: 0;
    font-size: 26px;
    font-weight: 600;
}

.admin-panel__logout {
    padding: 6px 16px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 5px;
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

.admin-panel__text {
    margin-bottom: 24px;
    opacity: 0.8;
}

.admin-panel__sections {
    display: grid;
    gap: 12px;
    max-width: 560px;
    padding-left: 0;
    list-style: none;
}

.admin-panel__section {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    padding: 14px 16px;
    background-color: var(--secondary-bg, #2c2c33);
    border-radius: 5px;
}

.admin-panel__section-title {
    font-weight: 600;
}

.admin-panel__section-link {
    font-weight: 600;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
        }
    }
}

.admin-panel__section-note {
    font-size: 14px;
    opacity: 0.65;
}
</style>
