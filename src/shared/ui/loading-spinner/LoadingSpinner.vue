<template>
    <div class="loading-spinner" role="status" aria-live="polite">
        <span class="loading-spinner__icon" aria-hidden="true"></span>
        <span class="visually-hidden">{{ text }}</span>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    /** Текст для скринридеров: что именно загружается */
    text: string
}>()
</script>

<style scoped>
.loading-spinner {
    display: flex;
    justify-content: center;
    margin: 80px 0;
}

.loading-spinner__icon {
    width: 40px;
    height: 40px;
    border: 3px solid var(--accent-text, #7aedf5);
    border-top-color: transparent;
    border-radius: 50%;
    animation: loading-spinner-rotate 0.8s linear infinite;
}

@keyframes loading-spinner-rotate {
    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .loading-spinner__icon {
        animation-duration: 2s;
    }
}
</style>
