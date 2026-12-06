<template>
    <section class="profile-block" aria-labelledby="profile-block-title">
        <div class="container">
            <ErrorMessage
                v-if="error"
                :text="t('profile.loadError')"
                :retry-label="t('common.retry')"
                @retry="refresh()"
            />

            <LoadingSpinner v-else-if="pending" :text="t('profile.loading')" />

            <template v-else>
                <ProfileOverview
                    :full-name="profile.fullName"
                    :title="profile.title"
                    :headline="profile.headline"
                    :summary="profile.summary"
                    :experience-years="profile.experienceYears"
                    :location="profile.location"
                    :languages="profile.languages"
                />

                <ProfileContacts :cv-url="profile.cvUrl" :contacts="profile.contacts" />

                <ProfileExperienceList :experience="profile.experience" />
                <ProfileSkills :groups="profile.skills" />
                <ProfileEducationList :education="profile.education" />
            </template>
        </div>
    </section>
</template>

<script setup lang="ts">
import { $fetch, useI18n } from '#imports'
import { createEmptyProfile, type Profile } from '@/entities/profile'
import { useAppLocale, useCachedAsyncData } from '@/shared/composables'
import { ErrorMessage } from '@/shared/ui/error-message'
import { LoadingSpinner } from '@/shared/ui/loading-spinner'
import ProfileOverview from './ProfileOverview.vue'
import ProfileContacts from './ProfileContacts.vue'
import ProfileExperienceList from './ProfileExperienceList.vue'
import ProfileSkills from './ProfileSkills.vue'
import ProfileEducationList from './ProfileEducationList.vue'

const { t } = useI18n()
const locale = useAppLocale()

// Ключ зависит от языка: данные сервер отдаёт уже локализованными, поэтому
// после переключения языка нужен отдельный запрос, а не refetch того же ключа.
const profileLocale = locale.value

const { data: profile, error, pending, refresh } = await useCachedAsyncData(
    `profile-${profileLocale}`,
    () => $fetch<Profile>('/api/profile', { query: { locale: profileLocale } }),
    { default: createEmptyProfile }
)
</script>

<style scoped>
.profile-block {
    padding-top: 30px;
    margin-bottom: 100px;
}

@media screen and (max-width: 767px) {
    .profile-block {
        margin-bottom: 60px;
    }
}
</style>
