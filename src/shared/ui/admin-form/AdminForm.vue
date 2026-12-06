<template>
    <div class="admin-form">
        <section v-for="section in schema" :key="section.title" class="admin-form__section">
            <h2 v-if="!hideSectionTitle" class="admin-form__section-title">{{ section.title }}</h2>

            <AdminFormFields
                :fields="section.fields"
                :model="model"
                :errors="errors"
                :id-prefix="idPrefix"
                :disabled="disabled"
                @change="handleChange"
            />
        </section>
    </div>
</template>

<script setup lang="ts" generic="T extends object">
import type { FormFieldErrors } from '@/shared/constants'
import type { FormFieldChange, FormSchema } from './types'
import AdminFormFields from './AdminFormFields.vue'

withDefaults(
    defineProps<{
        schema: FormSchema<T>
        errors?: FormFieldErrors
        idPrefix: string
        disabled?: boolean
        hideSectionTitle?: boolean
    }>(),
    {
        errors: undefined,
        disabled: false,
        hideSectionTitle: false
    }
)

const emit = defineEmits<{
    change: [name: string]
}>()

const model = defineModel<T>({ required: true })

const handleChange = (change: FormFieldChange): void => {
    model.value = { ...model.value, [change.name]: change.value } as T
    emit('change', change.name)
}
</script>

<style scoped>
.admin-form {
    display: grid;
    gap: 28px;
}

.admin-form__section {
    display: grid;
    gap: 14px;
}

.admin-form__section-title {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
}
</style>
