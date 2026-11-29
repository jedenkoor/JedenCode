<template>
    <form class="admin-login-form" @submit.prevent="emit('submit')">
        <label class="admin-login-form__label" for="admin-password">Пароль</label>

        <input
            id="admin-password"
            v-model="password"
            class="admin-login-form__input"
            type="password"
            name="password"
            autocomplete="current-password"
            :disabled="isSending"
            :aria-invalid="errorText ? 'true' : undefined"
            :aria-describedby="errorText ? 'admin-login-error' : undefined"
        />

        <p v-if="errorText" id="admin-login-error" class="admin-login-form__error" role="alert">
            {{ errorText }}
        </p>

        <button class="admin-login-form__submit" type="submit" :disabled="isSending">
            {{ isSending ? 'Проверяем…' : 'Войти' }}
        </button>
    </form>
</template>

<script setup lang="ts">
import { computed, type ComputedRef } from 'vue'
import type { AdminLoginState } from '../model/useAdminAuth'

const props = defineProps<{
    state: AdminLoginState
}>()

const emit = defineEmits<{
    submit: []
}>()

const password = defineModel<string>({ required: true })

const ERROR_TEXTS: Partial<Record<AdminLoginState, string>> = {
    emptyPassword: 'Введите пароль.',
    invalidPassword: 'Неверный пароль.',
    rateLimited: 'Слишком много попыток. Попробуйте через 15 минут.',
    unavailable: 'Вход сейчас недоступен: администратор не настроил пароль.',
    failed: 'Не удалось войти. Попробуйте ещё раз.'
}

const isSending: ComputedRef<boolean> = computed(() => props.state === 'sending')
const errorText: ComputedRef<string | undefined> = computed(() => ERROR_TEXTS[props.state])
</script>

<style scoped>
.admin-login-form {
    display: grid;
    gap: 8px;
}

.admin-login-form__label {
    font-size: 14px;
    opacity: 0.75;
}

.admin-login-form__input {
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

.admin-login-form__error {
    margin: 0;
    color: var(--error-text, #ffb3b3);
    font-size: 14px;
}

.admin-login-form__submit {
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
