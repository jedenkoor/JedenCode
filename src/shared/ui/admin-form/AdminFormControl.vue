<template>
    <input
        v-if="field.kind === 'text' || field.kind === 'url' || field.kind === 'number'"
        :id="id"
        class="admin-form-control__input"
        :type="inputType"
        :value="textValue"
        :placeholder="field.placeholder"
        :min="field.kind === 'number' ? field.min : undefined"
        :max="field.kind === 'number' ? field.max : undefined"
        :aria-describedby="describedBy"
        :aria-invalid="invalid ? 'true' : undefined"
        :disabled="disabled"
        @input="handleTextInput"
    />

    <textarea
        v-else-if="field.kind === 'textarea'"
        :id="id"
        class="admin-form-control__textarea"
        :rows="textareaRows"
        :value="textValue"
        :placeholder="field.placeholder"
        :aria-describedby="describedBy"
        :aria-invalid="invalid ? 'true' : undefined"
        :disabled="disabled"
        @input="handleTextInput"
    ></textarea>

    <SelectRoot
        v-else-if="field.kind === 'select'"
        :model-value="textValue"
        @update:model-value="handleSelect"
    >
        <SelectTrigger
            :id="id"
            class="admin-form-control__select"
            :aria-describedby="describedBy"
            :aria-invalid="invalid ? 'true' : undefined"
            :disabled="disabled"
        >
            <SelectValue :placeholder="field.placeholder" />
            <span class="admin-form-control__select-arrow" aria-hidden="true">▾</span>
        </SelectTrigger>

        <SelectPortal>
            <SelectContent class="admin-form-control__select-content" position="popper" :side-offset="4">
                <SelectViewport>
                    <SelectItem
                        v-for="option in field.options"
                        :key="option.value"
                        class="admin-form-control__select-item"
                        :value="option.value"
                    >
                        <SelectItemText>{{ option.label }}</SelectItemText>
                    </SelectItem>
                </SelectViewport>
            </SelectContent>
        </SelectPortal>
    </SelectRoot>

    <div v-else-if="field.kind === 'switch'" class="admin-form-control__switch-row">
        <SwitchRoot
            :id="id"
            class="admin-form-control__switch"
            :model-value="checkIsOn"
            :aria-describedby="describedBy"
            :aria-invalid="invalid ? 'true' : undefined"
            :aria-labelledby="`${id}-label`"
            :disabled="disabled"
            @update:model-value="handleSwitch"
        >
            <SwitchThumb class="admin-form-control__switch-thumb" />
        </SwitchRoot>

        <span :id="`${id}-label`" class="admin-form-control__switch-label">
            {{ checkIsOn ? field.onLabel : field.offLabel }}
        </span>
    </div>

    <ChipsEditor
        v-else-if="field.kind === 'chips'"
        :input-id="id"
        :model-value="chipItems"
        :described-by="describedBy"
        :invalid="invalid"
        :disabled="disabled"
        :placeholder="field.placeholder"
        :add-label="field.addLabel"
        @update:model-value="handleChips"
    />

    <AdminFormRepeatable
        v-else-if="field.kind === 'repeatable'"
        :field="field"
        :model-value="modelValue"
        :errors="errors"
        :id-prefix="idPrefix"
        :field-path="fieldPath"
        :disabled="disabled"
        @update:model-value="handleRepeatable"
    />
</template>

<script setup lang="ts" generic="T extends object">
import { computed, type ComputedRef } from 'vue'
import {
    SelectContent,
    SelectItem,
    SelectItemText,
    SelectPortal,
    SelectRoot,
    SelectTrigger,
    SelectValue,
    SelectViewport,
    SwitchRoot,
    SwitchThumb
} from 'reka-ui'
import type { FormFieldErrors } from '@/shared/constants'
import type { FormField } from './types'
import { readFormStringList } from './formValues'
import AdminFormRepeatable from './AdminFormRepeatable.vue'
import ChipsEditor from './ChipsEditor.vue'

const DEFAULT_TEXTAREA_ROWS = 4

const props = withDefaults(
    defineProps<{
        field: FormField<T>
        id: string
        modelValue: unknown
        describedBy?: string
        invalid?: boolean
        disabled?: boolean
        errors?: FormFieldErrors
        idPrefix: string
        fieldPath: string
    }>(),
    {
        describedBy: undefined,
        invalid: false,
        disabled: false,
        errors: undefined
    }
)

const emit = defineEmits<{
    'update:modelValue': [value: unknown]
}>()

const inputType: ComputedRef<'text' | 'url' | 'number'> = computed(() => {
    if (props.field.kind === 'url') return 'url'
    if (props.field.kind === 'number') return 'number'

    return 'text'
})

const textValue: ComputedRef<string> = computed(() => String(props.modelValue ?? ''))
const checkIsOn: ComputedRef<boolean> = computed(() => Boolean(props.modelValue))
const chipItems: ComputedRef<string[]> = computed(() => readFormStringList(props.modelValue))

const textareaRows: ComputedRef<number> = computed(() =>
    props.field.kind === 'textarea' ? (props.field.rows ?? DEFAULT_TEXTAREA_ROWS) : DEFAULT_TEXTAREA_ROWS
)

const handleTextInput = (event: Event): void => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement

    if (props.field.kind === 'number' && props.field.valueMode === 'number') {
        const numericValue = target.value === '' ? 0 : Number(target.value)

        emit('update:modelValue', Number.isFinite(numericValue) ? numericValue : 0)

        return
    }

    emit('update:modelValue', target.value)
}

const handleSelect = (value: unknown): void => {
    emit('update:modelValue', value)
}

const handleSwitch = (value: unknown): void => {
    emit('update:modelValue', Boolean(value))
}

const handleChips = (value: string[]): void => {
    emit('update:modelValue', value)
}

const handleRepeatable = (value: Record<string, unknown>[]): void => {
    emit('update:modelValue', value)
}
</script>

<style scoped>
.admin-form-control__input,
.admin-form-control__textarea {
    width: 100%;
    padding: 9px 11px;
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

    &:disabled {
        cursor: default;
        opacity: 0.6;
    }
}

.admin-form-control__textarea {
    resize: vertical;
}

.admin-form-control__select {
    display: flex;
    align-items: center;
    justify-content: space-between;
    align-self: start;
    width: 100%;
    height: 40px;
    padding: 0 11px;
    background-color: var(--secondary-bg, #2c2c33);
    border: 1px solid var(--main-text, #fff);
    border-radius: 5px;
    color: var(--main-text, #fff);
    font: inherit;
    text-align: left;
    cursor: pointer;

    &:focus-visible {
        border-color: var(--accent-text, #7aedf5);
        outline: none;
    }

    &:disabled {
        cursor: default;
        opacity: 0.6;
    }
}

.admin-form-control__select-arrow {
    margin-left: 8px;
    font-size: 12px;
    opacity: 0.7;
}

:global(.admin-form-control__select-content) {
    z-index: 50;
    min-width: var(--reka-select-trigger-width);
    padding: 4px;
    background-color: var(--secondary-bg, #2c2c33);
    border: 1px solid var(--border-color, rgba(127, 127, 127, 0.35));
    border-radius: 5px;
    color: var(--main-text, #fff);
    box-shadow: 0 8px 24px rgba(10, 12, 14, 0.45);
}

:global(.admin-form-control__select-item) {
    padding: 8px 10px;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    outline: none;
}

:global(.admin-form-control__select-item[data-highlighted]) {
    background-color: var(--accent, #7aedf5);
    color: var(--accent-contrast, #222222);
}

.admin-form-control__switch-row {
    display: flex;
    align-items: center;
    gap: 12px;
}

.admin-form-control__switch {
    position: relative;
    width: 44px;
    height: 24px;
    padding: 0;
    background-color: var(--secondary-bg, #2c2c33);
    border: 1px solid var(--main-text, #fff);
    border-radius: 12px;
    cursor: pointer;

    &[data-state='checked'] {
        background-color: var(--accent, #7aedf5);
        border-color: var(--accent, #7aedf5);
    }

    &:disabled {
        cursor: default;
        opacity: 0.6;
    }
}

.admin-form-control__switch-thumb {
    display: block;
    width: 18px;
    height: 18px;
    background-color: var(--main-text, #fff);
    border-radius: 50%;
    transform: translateX(2px);
    transition: transform 0.2s;

    &[data-state='checked'] {
        background-color: var(--accent-contrast, #222222);
        transform: translateX(22px);
    }
}

.admin-form-control__switch-label {
    font-size: 14px;
    opacity: 0.8;
}
</style>
