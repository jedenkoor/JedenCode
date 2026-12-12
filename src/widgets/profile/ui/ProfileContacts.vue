<template>
    <div class="profile-contacts">
        <a class="profile-contacts__action" :href="cvUrl" download @click="trackCvDownload">{{ t('profile.cv') }}</a>
        <a
            v-for="contact in contacts"
            :key="contact.kind"
            class="profile-contacts__action"
            :href="contact.href"
            :target="contact.isExternal ? '_blank' : undefined"
            :rel="contact.isExternal ? 'noopener noreferrer' : undefined"
            @click="trackContactClick(contact.kind)"
        >
            {{ contact.label }}
            <span v-if="contact.isExternal" class="visually-hidden">{{ t('common.opensInNewTab') }}</span>
        </a>
    </div>
</template>

<script setup lang="ts">
import { useI18n } from '#imports'
import type { ProfileContact } from '@/entities/profile'
import { ANALYTICS_EVENTS, trackAnalyticsEvent } from '@/shared/lib/analytics'

const { t } = useI18n()

defineProps<{
    cvUrl: string
    contacts: ProfileContact[]
}>()

const trackCvDownload = (): void => {
    trackAnalyticsEvent(ANALYTICS_EVENTS.cvDownload)
}

const trackContactClick = (kind: ProfileContact['kind']): void => {
    trackAnalyticsEvent(ANALYTICS_EVENTS.contactClick, { kind })
}
</script>

<style scoped>
.profile-contacts {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 24px;
}

.profile-contacts__action {
    padding: 6px 14px;
    border: 1px solid var(--main-text, #fff);
    border-radius: 5px;
    font-size: 14px;
    overflow-wrap: anywhere;

    @media (hover: hover) {
        &:hover {
            color: var(--accent-text, #7aedf5);
            border-color: var(--accent-text, #7aedf5);
        }
    }
}
</style>
