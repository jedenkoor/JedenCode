<template>
    <form class="admin-project-form" @submit.prevent="emit('submit')">
        <AdminForm
            v-model="model"
            id-prefix="project"
            :schema="PROJECT_FORM_SCHEMA"
            :errors="errors"
            :disabled="isSaving"
            @change="handleChange"
        />

        <div class="admin-project-form__actions">
            <button class="admin-project-form__submit" type="submit" :disabled="isSaving">
                {{ isSaving ? 'Сохраняем…' : 'Сохранить' }}
            </button>

            <button class="admin-project-form__cancel" type="button" :disabled="isSaving" @click="emit('cancel')">
                Отмена
            </button>
        </div>
    </form>
</template>

<script setup lang="ts">
import { computed, type ComputedRef } from 'vue'
import type { ProjectInputErrors, ProjectInputField } from '@/shared/constants'
import { AdminForm } from '@/shared/ui/admin-form'
import { PROJECT_FORM_SCHEMA } from '../model/projectFormSchema'
import type { AdminProjectFormState, ProjectFormValues } from '../model/useAdminProjectForm'

const props = defineProps<{
    errors: ProjectInputErrors
    state: AdminProjectFormState
}>()

const emit = defineEmits<{
    submit: []
    cancel: []
    change: [field: ProjectInputField]
}>()

const model = defineModel<ProjectFormValues>({ required: true })

const isSaving: ComputedRef<boolean> = computed(() => props.state === 'saving')

const handleChange = (name: string): void => {
    emit('change', name as ProjectInputField)
}
</script>

<style scoped>
.admin-project-form {
    display: grid;
    gap: 28px;
}

.admin-project-form__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.admin-project-form__submit {
    padding: 9px 22px;
    background-color: var(--accent, #7aedf5);
    border: none;
    border-radius: 5px;
    color: var(--accent-contrast, #222222);
    font: inherit;
    font-weight: 600;
    cursor: pointer;

    &:disabled {
        cursor: default;
        opacity: 0.6;
    }
}

.admin-project-form__cancel {
    padding: 9px 22px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 5px;
    color: var(--main-text, #fff);
    font: inherit;
    cursor: pointer;
}
</style>
