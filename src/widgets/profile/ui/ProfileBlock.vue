<template>
    <section class="profile-block" aria-labelledby="profile-block-title">
        <div class="container">
            <p v-if="error" class="profile-block__error">{{ t('profile.loadError') }}</p>

            <div v-else-if="pending" class="profile-block__loader" role="status" aria-live="polite">
                <span class="profile-block__spinner" aria-hidden="true"></span>
                <span class="visually-hidden">{{ t('profile.loading') }}</span>
            </div>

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

const { data: profile, error, pending } = await useCachedAsyncData(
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

.profile-block__error {
    max-width: 420px;
    margin: 80px auto;
    font-size: 18px;
    text-align: center;
}

.profile-block__loader {
    display: flex;
    justify-content: center;
    margin: 80px 0;
}

.profile-block__spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--accent-text, #7aedf5);
    border-top-color: transparent;
    border-radius: 50%;
    animation: profile-spin 0.8s linear infinite;
}

@keyframes profile-spin {
    to {
        transform: rotate(360deg);
    }
}

@media (prefers-reduced-motion: reduce) {
    .profile-block__spinner {
        animation-duration: 2s;
    }
}

@media screen and (max-width: 767px) {
    .profile-block {
        margin-bottom: 60px;
    }
}
</style>
