<template>
    <div class="admin-form-fields">
        <AdminFormField
            v-for="field in fields"
            :key="field.name"
            :id="resolveFieldId(field.name)"
            :label="field.label"
            :hint="field.hint"
            :error="errors?.[resolveFieldPath(field.name)]"
            :wide="field.wide"
            :hide-label="field.kind === 'switch'"
        >
            <template #default="{ id, ariaDescribedBy, invalid }">
                <AdminFormControl
                    :field="field"
                    :id="id"
                    :model-value="model[field.name]"
                    :described-by="ariaDescribedBy"
                    :invalid="invalid"
                    :disabled="disabled || field.disabled"
                    :errors="errors"
                    :id-prefix="idPrefix"
                    :field-path="resolveFieldPath(field.name)"
                    @update:model-value="handleChange(field.name, $event)"
                />
            </template>
        </AdminFormField>
    </div>
</template>

<script setup lang="ts" generic="T extends object">
import type { FormFieldErrors } from '@/shared/constants'
import type { FormField, FormFieldChange } from './types'
import { createFormFieldId, joinFormFieldPath } from './formValues'
import AdminFormControl from './AdminFormControl.vue'
import AdminFormField from './AdminFormField.vue'

const props = withDefaults(
    defineProps<{
        fields: FormField<T>[]
        model: T
        errors?: FormFieldErrors
        idPrefix: string
        fieldPathPrefix?: string
        disabled?: boolean
    }>(),
    {
        errors: undefined,
        fieldPathPrefix: '',
        disabled: false
    }
)

const emit = defineEmits<{
    change: [change: FormFieldChange]
}>()

const resolveFieldPath = (name: Extract<keyof T, string>): string =>
    joinFormFieldPath(props.fieldPathPrefix, name)

const resolveFieldId = (name: Extract<keyof T, string>): string =>
    createFormFieldId(props.idPrefix, resolveFieldPath(name))

const handleChange = (name: Extract<keyof T, string>, value: unknown): void => {
    emit('change', { name, value })
}
</script>

<style scoped>
.admin-form-fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
}

@media screen and (max-width: 767px) {
    .admin-form-fields {
        grid-template-columns: minmax(0, 1fr);
    }
}
</style>
