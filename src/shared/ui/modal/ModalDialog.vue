<template>
    <DialogRoot :open="open" @update:open="emit('update:open', $event)">
        <DialogPortal>
            <DialogOverlay class="modal-dialog__overlay" />

            <DialogContent class="modal-dialog__content">
                <DialogTitle class="modal-dialog__title">{{ title }}</DialogTitle>

                <DialogDescription v-if="description" class="modal-dialog__text">
                    {{ description }}
                </DialogDescription>

                <slot />

                <DialogClose class="modal-dialog__close" aria-label="Закрыть">
                    <span aria-hidden="true">×</span>
                </DialogClose>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>

<script setup lang="ts">
import {
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle
} from 'reka-ui'

defineProps<{
    open: boolean
    title: string
    description?: string
}>()

const emit = defineEmits<{
    'update:open': [value: boolean]
}>()
</script>

<style scoped>
.modal-dialog__overlay {
    position: fixed;
    inset: 0;
    z-index: 30;
    background-color: rgba(10, 12, 14, 0.7);
}

.modal-dialog__content {
    position: fixed;
    top: 50%;
    left: 50%;
    z-index: 31;
    width: min(560px, calc(100vw - 32px));
    max-height: calc(100vh - 64px);
    padding: 24px;
    overflow-y: auto;
    background-color: var(--secondary-bg, #2c2c33);
    border-radius: 8px;
    transform: translate(-50%, -50%);
}

.modal-dialog__title {
    margin: 0 0 8px;
    font-size: 20px;
    font-weight: 600;
}

.modal-dialog__text {
    margin: 0 0 20px;
    opacity: 0.8;
}

.modal-dialog__close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    padding: 0;
    background: none;
    border: none;
    color: var(--main-text, #fff);
    font-size: 22px;
    line-height: 1;
    cursor: pointer;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
        }
    }
}
</style>
