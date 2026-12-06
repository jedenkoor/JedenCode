<template>
    <div class="admin-form-repeatable">
        <p v-if="!items.length" class="admin-form-repeatable__empty">{{ emptyText }}</p>

        <ul v-else class="admin-form-repeatable__list">
            <li v-for="(item, index) in items" :key="index" class="admin-form-repeatable__item">
                <div class="admin-form-repeatable__head">
                    <h3 class="admin-form-repeatable__title">{{ field.itemLabel }} {{ index + 1 }}</h3>

                    <button
                        class="admin-form-repeatable__remove"
                        type="button"
                        :disabled="disabled"
                        @click="removeItem(index)"
                    >
                        {{ removeLabel }}
                    </button>
                </div>

                <AdminFormFields
                    :fields="field.fields"
                    :model="item"
                    :errors="errors"
                    :id-prefix="idPrefix"
                    :field-path-prefix="`${fieldPath}.${index}`"
                    :disabled="disabled"
                    @change="handleItemChange(index, $event)"
                />
            </li>
        </ul>

        <button
            class="admin-form-repeatable__add"
            type="button"
            :disabled="disabled"
            @click="addItem"
        >
            {{ addLabel }}
        </button>
    </div>
</template>

<script setup lang="ts" generic="T extends object">
import { computed, type ComputedRef } from 'vue'
import type { FormFieldErrors } from '@/shared/constants'
import type { FormFieldChange, RepeatableFormField } from './types'
import { checkIsFormRecordList } from './formValues'
import AdminFormFields from './AdminFormFields.vue'

const props = withDefaults(
    defineProps<{
        field: RepeatableFormField<T>
        modelValue: unknown
        errors?: FormFieldErrors
        idPrefix: string
        fieldPath: string
        disabled?: boolean
    }>(),
    {
        errors: undefined,
        disabled: false
    }
)

const emit = defineEmits<{
    'update:modelValue': [value: Record<string, unknown>[]]
}>()

const items: ComputedRef<Record<string, unknown>[]> = computed(() =>
    checkIsFormRecordList(props.modelValue) ? props.modelValue : []
)

const addLabel: ComputedRef<string> = computed(() => props.field.addLabel ?? 'Добавить')
const removeLabel: ComputedRef<string> = computed(() => props.field.removeLabel ?? 'Удалить')
const emptyText: ComputedRef<string> = computed(() => props.field.emptyText ?? 'Пока нет записей.')

const addItem = (): void => {
    emit('update:modelValue', [...items.value, props.field.createItem()])
}

const removeItem = (index: number): void => {
    emit(
        'update:modelValue',
        items.value.filter((_, itemIndex) => itemIndex !== index)
    )
}

const handleItemChange = (index: number, change: FormFieldChange): void => {
    const nextItems = items.value.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [change.name]: change.value } : item
    )

    emit('update:modelValue', nextItems)
}
</script>

<style scoped>
.admin-form-repeatable {
    display: grid;
    gap: 12px;
}

.admin-form-repeatable__empty {
    margin: 0;
    font-size: 14px;
    opacity: 0.6;
}

.admin-form-repeatable__list {
    display: grid;
    gap: 12px;
    margin: 0;
    padding-left: 0;
    list-style: none;
}

.admin-form-repeatable__item {
    display: grid;
    gap: 14px;
    padding: 16px;
    border: 1px solid var(--border-color, rgba(127, 127, 127, 0.35));
    border-radius: 6px;
}

.admin-form-repeatable__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
}

.admin-form-repeatable__title {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
}

.admin-form-repeatable__remove {
    padding: 0;
    background: none;
    border: none;
    color: var(--error-text, #ffb3b3);
    font: inherit;
    font-size: 14px;
    cursor: pointer;

    &:disabled {
        cursor: default;
        opacity: 0.5;
    }
}

.admin-form-repeatable__add {
    justify-self: start;
    padding: 8px 14px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 5px;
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

    &:disabled {
        cursor: default;
        opacity: 0.5;
    }
}
</style>
