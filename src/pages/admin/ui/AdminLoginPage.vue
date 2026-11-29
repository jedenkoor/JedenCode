<template>
    <div class="container admin-login">
        <h1 class="admin-login__title">Вход в админку</h1>

        <form class="admin-login__form" @submit.prevent="login">
            <label class="admin-login__label" for="admin-password">Пароль</label>

            <input
                id="admin-password"
                v-model="password"
                class="admin-login__input"
                type="password"
                name="password"
                autocomplete="current-password"
                :disabled="state === 'sending'"
                :aria-invalid="errorText ? 'true' : undefined"
                :aria-describedby="errorText ? 'admin-login-error' : undefined"
            />

            <p v-if="errorText" id="admin-login-error" class="admin-login__error" role="alert">
                {{ errorText }}
            </p>

            <button class="admin-login__submit" type="submit" :disabled="state === 'sending'">
                {{ state === 'sending' ? 'Проверяем…' : 'Войти' }}
            </button>
        </form>
    </div>
</template>

<script setup lang="ts">
import { computed, type ComputedRef } from 'vue'
import { useHead, useSeoMeta } from '#imports'
import { useAdminAuth, type AdminLoginState } from '@/features/admin-auth'

const { state, password, login } = useAdminAuth()

const ERROR_TEXTS: Partial<Record<AdminLoginState, string>> = {
    emptyPassword: 'Введите пароль.',
    invalidPassword: 'Неверный пароль.',
    rateLimited: 'Слишком много попыток. Попробуйте через 15 минут.',
    unavailable: 'Вход сейчас недоступен: администратор не настроил пароль.',
    failed: 'Не удалось войти. Попробуйте ещё раз.'
}

const errorText: ComputedRef<string | undefined> = computed(() => ERROR_TEXTS[state.value])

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

.admin-login__form {
    display: grid;
    gap: 8px;
}

.admin-login__label {
    font-size: 14px;
    opacity: 0.75;
}

.admin-login__input {
    width: 100%;
    padding: 10px 12px;
    background-color: var(--secondary-bg, #2c2c33);
    border: 1px solid transparent;
    border-radius: 5px;
    color: var(--main-text, #fff);
    font: inherit;

    &:focus-visible {
        border-color: var(--accent-text, #7aedf5);
        outline: none;
    }

    &[aria-invalid='true'] {
        border-color: var(--error-text, #ffb3b3);
    }
}

.admin-login__error {
    margin: 0;
    color: var(--error-text, #ffb3b3);
    font-size: 14px;
}

.admin-login__submit {
    justify-self: start;
    margin-top: 8px;
    padding: 8px 20px;
    background-color: var(--accent, #7aedf5);
    border: none;
    border-radius: 5px;
    color: var(--accent-contrast, #222222);
    font: inherit;
    font-weight: 600;
    cursor: pointer;

    &:disabled {
        cursor: default;
        opacity: 0.6;
    }
}
</style>
