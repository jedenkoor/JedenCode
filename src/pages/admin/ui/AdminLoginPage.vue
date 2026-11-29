<template>
    <div class="container admin-login">
        <h1 class="admin-login__title">Вход в админку</h1>

        <AdminLoginForm v-model="password" :state="state" @submit="login" />
    </div>
</template>

<script setup lang="ts">
import { useHead, useSeoMeta } from '#imports'
import { AdminLoginForm, useAdminAuth } from '@/features/admin-auth'

const { state, password, login } = useAdminAuth()

useSeoMeta({
    title: 'Вход в админку — JedenCode',
    robots: 'noindex'
})

useHead({
    htmlAttrs: { lang: 'ru' }
})
</script>

<style scoped>
.admin-login {
    max-width: 420px;
    padding-top: 60px;
    padding-bottom: 120px;
}

.admin-login__title {
    margin-top: 0;
    margin-bottom: 24px;
    font-size: 26px;
    font-weight: 600;
}
</style>
