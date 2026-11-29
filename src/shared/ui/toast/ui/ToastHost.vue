<template>
    <div class="toast-host" role="status" aria-live="polite">
        <div v-for="toast in toasts" :key="toast.id" class="toast-host__item" :class="`m-${toast.tone}`">
            <div class="toast-host__body">
                <p class="toast-host__title">{{ toast.title }}</p>
                <p v-if="toast.description" class="toast-host__text">{{ toast.description }}</p>
            </div>

            <button
                class="toast-host__close"
                type="button"
                :aria-label="`Закрыть сообщение: ${toast.title}`"
                @click="dismissToast(toast.id)"
            >
                <span aria-hidden="true">×</span>
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useToast } from '../model/useToast'

const { toasts, dismissToast } = useToast()
</script>

<style scoped>
.toast-host {
    position: fixed;
    right: 24px;
    bottom: 24px;
    z-index: 40;
    display: grid;
    gap: 10px;
    max-width: min(360px, calc(100vw - 32px));
}

.toast-host__item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 14px;
    background-color: var(--secondary-bg, #2c2c33);
    border-left: 4px solid var(--accent, #7aedf5);
    border-radius: 6px;
    box-shadow: 0 8px 24px rgba(10, 12, 14, 0.35);

    &.m-error {
        border-left-color: var(--error-text, #ffb3b3);
    }
}

.toast-host__body {
    flex: 1;
}

.toast-host__title {
    margin: 0;
    font-weight: 600;
}

.toast-host__text {
    margin: 4px 0 0;
    font-size: 14px;
    opacity: 0.8;
}

.toast-host__close {
    padding: 0;
    background: none;
    border: none;
    color: var(--main-text, #fff);
    font-size: 18px;
    line-height: 1;
    cursor: pointer;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
        }
    }
}

@media screen and (max-width: 767px) {
    .toast-host {
        right: 16px;
        bottom: 16px;
        left: 16px;
    }
}
</style>
