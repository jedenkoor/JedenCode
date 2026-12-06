<template>
    <div class="container admin-profile-page">
        <div class="admin-profile-page__head">
            <h1 class="admin-profile-page__title">Профиль и опыт</h1>

            <NuxtLink class="admin-profile-page__back" to="/admin">Назад в панель</NuxtLink>
        </div>

        <p class="admin-profile-page__note">
            Изменения появятся на сайте после сохранения.
        </p>

        <p v-if="state === 'loading'" class="admin-profile-page__note" role="status">
            Загружаем профиль…
        </p>

        <div v-else-if="state === 'error'" class="admin-profile-page__error" role="alert">
            <p class="admin-profile-page__note">Не удалось загрузить профиль.</p>
            <button class="admin-profile-page__retry" type="button" @click="loadProfile">
                Повторить
            </button>
        </div>

        <AdminProfileForm
            v-else
            v-model="profile"
            :errors="errors"
            :state="state"
            @save="save"
            @cancel="back"
            @change="clearFieldError"
        />
    </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { navigateTo, useHead, useSeoMeta } from '#imports'
import { NuxtLink } from '#components'
import { AdminProfileForm, useAdminProfile } from '@/features/admin-profile'

const { profile, errors, state, loadProfile, save, clearFieldError } = useAdminProfile()

const back = async (): Promise<void> => {
    await navigateTo('/admin')
}

onMounted(loadProfile)

useSeoMeta({
    title: 'Профиль — админка JedenCode',
    robots: 'noindex'
})

useHead({
    htmlAttrs: { lang: 'ru' }
})
</script>

<style scoped>
.admin-profile-page {
    max-width: 1100px;
    padding-top: 40px;
    padding-bottom: 120px;
}

.admin-profile-page__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 8px;
}

.admin-profile-page__title {
    margin: 0;
    font-size: 26px;
    font-weight: 600;
}

.admin-profile-page__back {
    font-size: 14px;
    opacity: 0.75;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
            opacity: 1;
        }
    }
}

.admin-profile-page__note {
    margin: 0;
    opacity: 0.8;
}

.admin-profile-page__error {
    display: grid;
    justify-items: start;
    gap: 12px;
}

.admin-profile-page__retry {
    padding: 6px 14px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 4px;
    color: var(--main-text, #fff);
    font: inherit;
    font-size: 14px;
    cursor: pointer;
}
</style>
