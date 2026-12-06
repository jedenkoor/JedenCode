<template>
    <div class="error-message">
        <p class="error-message__text" role="alert">{{ text }}</p>

        <button v-if="retryLabel" class="error-message__retry" type="button" @click="emit('retry')">
            {{ retryLabel }}
        </button>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    /** Готовый текст ошибки: формулировку даёт вызывающая сторона */
    text: string
    /** Подпись кнопки повтора; без неё кнопка не показывается */
    retryLabel?: string
}>()

const emit = defineEmits<{
    retry: []
}>()
</script>

<style scoped>
.error-message {
    display: grid;
    justify-items: center;
    gap: 12px;
    max-width: 420px;
    margin: 80px auto;
    text-align: center;
}

.error-message__text {
    margin: 0;
    font-size: 18px;
}

.error-message__retry {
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
