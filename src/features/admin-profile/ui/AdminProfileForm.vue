<template>
    <form class="admin-profile-form" @submit.prevent="emit('save')">
        <TabsRoot v-model="activeTab" :unmount-on-hide="false" class="admin-profile-form__tabs">
            <TabsList class="admin-profile-form__tab-list" aria-label="Разделы профиля">
                <TabsTrigger
                    v-for="tab in PROFILE_TABS"
                    :key="tab.value"
                    :value="tab.value"
                    class="admin-profile-form__tab"
                >
                    {{ tab.label }}
                    <span v-if="errorCounts[tab.value]" class="admin-profile-form__tab-badge">
                        {{ errorCounts[tab.value] }}
                    </span>
                </TabsTrigger>
            </TabsList>

            <TabsContent
                v-for="tab in PROFILE_TABS"
                :key="tab.value"
                :value="tab.value"
                class="admin-profile-form__content"
            >
                <AdminForm
                    v-model="model"
                    id-prefix="profile"
                    :schema="[tab.section]"
                    :errors="errors"
                    :disabled="isSaving"
                    hide-section-title
                    @change="handleChange"
                />
            </TabsContent>
        </TabsRoot>

        <div class="admin-profile-form__actions">
            <button class="admin-profile-form__submit" type="submit" :disabled="isSaving">
                {{ isSaving ? 'Сохраняем…' : 'Сохранить' }}
            </button>

            <button
                class="admin-profile-form__cancel"
                type="button"
                :disabled="isSaving"
                @click="emit('cancel')"
            >
                Назад в панель
            </button>
        </div>
    </form>
</template>

<script setup lang="ts">
import { computed, ref, watch, type ComputedRef, type Ref } from 'vue'
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import type { ProfileAdmin } from '@/entities/profile'
import type { FormFieldErrors } from '@/shared/constants'
import { AdminForm } from '@/shared/ui/admin-form'
import type { AdminProfileState } from '../model/useAdminProfile'
import { PROFILE_TABS, type ProfileTabValue } from '../model/profileFormSchema'

const props = defineProps<{
    errors: FormFieldErrors
    state: AdminProfileState
}>()

const emit = defineEmits<{
    save: []
    cancel: []
    change: [name: string]
}>()

const model = defineModel<ProfileAdmin>({ required: true })

const activeTab: Ref<string> = ref('main')
const isSaving: ComputedRef<boolean> = computed(() => props.state === 'saving')

const checkHasPrefix = (path: string, prefix: string): boolean =>
    path === prefix || path.startsWith(`${prefix}.`)

const resolveTabValue = (path: string): ProfileTabValue => {
    const tab = PROFILE_TABS.find(item => item.errorPrefix && checkHasPrefix(path, item.errorPrefix))

    return tab?.value ?? 'main'
}

const errorCounts: ComputedRef<Record<ProfileTabValue, number>> = computed(() => {
    const counts: Record<ProfileTabValue, number> = {
        main: 0,
        contacts: 0,
        experience: 0,
        education: 0,
        languages: 0,
        skills: 0
    }

    for (const path of Object.keys(props.errors)) counts[resolveTabValue(path)] += 1

    return counts
})

watch(
    () => props.state,
    state => {
        if (state !== 'ready' || !Object.keys(props.errors).length) return

        const firstTab = PROFILE_TABS.find(tab => errorCounts.value[tab.value] > 0)

        if (firstTab) activeTab.value = firstTab.value
    }
)

const handleChange = (name: string): void => {
    emit('change', name)
}
</script>

<style scoped>
.admin-profile-form {
    display: grid;
    gap: 24px;
}

.admin-profile-form__tabs {
    display: grid;
    gap: 20px;
}

.admin-profile-form__tab-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    border-bottom: 1px solid var(--secondary-bg, #2c2c33);
}

.admin-profile-form__tab {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 12px;
    background: none;
    border: none;
    border-bottom: 2px solid transparent;
    color: var(--main-text, #fff);
    font: inherit;
    font-size: 14px;
    opacity: 0.7;
    cursor: pointer;

    &[data-state='active'] {
        border-bottom-color: var(--accent, #7aedf5);
        color: var(--accent-text, #7aedf5);
        opacity: 1;
    }

    @media (hover: hover) {
        &:hover {
            opacity: 1;
        }
    }
}

.admin-profile-form__tab-badge {
    min-width: 18px;
    padding: 1px 6px;
    background-color: var(--error-text, #ffb3b3);
    border-radius: 10px;
    color: var(--main-bg, #222222);
    font-size: 12px;
    font-weight: 600;
    line-height: 1.4;
    text-align: center;
}

.admin-profile-form__content {
    outline: none;
}

.admin-profile-form__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.admin-profile-form__submit {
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

.admin-profile-form__cancel {
    padding: 9px 22px;
    background: none;
    border: 1px solid var(--main-text, #fff);
    border-radius: 5px;
    color: var(--main-text, #fff);
    font: inherit;
    cursor: pointer;

    &:disabled {
        cursor: default;
        opacity: 0.6;
    }
}
</style>
