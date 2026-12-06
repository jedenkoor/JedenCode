<template>
    <div class="admin-form-field" :class="{ 'm-wide': wide }">
        <label v-if="!hideLabel" class="admin-form-field__label" :for="id">{{ label }}</label>

        <slot :id="id" :aria-described-by="ariaDescribedBy" :invalid="isInvalid" />

        <p v-if="hint" :id="hintId" class="admin-form-field__hint">{{ hint }}</p>

        <p v-if="error" :id="errorId" class="admin-form-field__error" role="alert">{{ errorText }}</p>
    </div>
</template>

<script setup lang="ts">
import { computed, type ComputedRef } from 'vue'
import type { FormFieldError } from '@/shared/constants'
import { FORM_FIELD_ERROR_TEXTS } from './errors'

const props = defineProps<{
    id: string
    label: string
    error?: FormFieldError
    hint?: string
    wide?: boolean
    hideLabel?: boolean
}>()

const errorId: ComputedRef<string> = computed(() => `${props.id}-error`)
const hintId: ComputedRef<string> = computed(() => `${props.id}-hint`)
const isInvalid: ComputedRef<boolean> = computed(() => Boolean(props.error))

const ariaDescribedBy: ComputedRef<string | undefined> = computed(() => {
    const ids = [props.hint ? hintId.value : null, props.error ? errorId.value : null].filter(
        (id): id is string => Boolean(id)
    )

    return ids.length ? ids.join(' ') : undefined
})

const errorText: ComputedRef<string | undefined> = computed(() =>
    props.error ? FORM_FIELD_ERROR_TEXTS[props.error] : undefined
)
</script>

<style scoped>
.admin-form-field {
    display: flex;
    flex-direction: column;
    gap: 6px;

    &.m-wide {
        grid-column: 1 / -1;
    }
}

.admin-form-field__label {
    font-size: 14px;
    opacity: 0.75;
}

.admin-form-field__hint {
    margin: 0;
    font-size: 13px;
    opacity: 0.6;
}

.admin-form-field__error {
    margin: 0;
    color: var(--error-text, #ffb3b3);
    font-size: 13px;
}
</style>
