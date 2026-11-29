<template>
    <p class="error-message" role="alert">{{ text }}</p>
</template>

<script setup lang="ts">
defineProps<{
    /** Готовый текст ошибки: формулировку даёт вызывающая сторона */
    text: string
}>()
</script>

<style scoped>
.error-message {
    max-width: 420px;
    margin: 80px auto;
    font-size: 18px;
    text-align: center;
}
</style>
