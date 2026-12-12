<template>
    <div class="app-wrapper">
        <SiteHeader />

        <main class="app-content">
            <NuxtPage />
        </main>

        <SiteFooter />

        <ToastHost />
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useHead, useI18n, useLocaleHead, useRoute, useRuntimeConfig, useSeoMeta } from '#imports'
import { NuxtPage } from '#components'
import { SiteHeader } from '@/widgets/header'
import { SiteFooter } from '@/widgets/footer'
import { useAppLocale } from '@/shared/composables'
import { ToastHost } from '@/shared/ui/toast'
import { SITE_OG_IMAGE_URL, SITE_URL } from './config/site'
import { buildSiteJsonLd } from './config/seo'

const { t } = useI18n()
const route = useRoute()
const appLocale = useAppLocale()
const localeHead = useLocaleHead({ seo: true })
const runtimeConfig = useRuntimeConfig()

const umamiWebsiteId = runtimeConfig.public.umamiWebsiteId
const checkIsAnalyticsEnabled = !import.meta.dev && Boolean(umamiWebsiteId)

const analyticsScript = checkIsAnalyticsEnabled
    ? [
          {
              src: runtimeConfig.public.umamiScriptUrl,
              async: true,
              defer: true,
              'data-website-id': umamiWebsiteId,
              'data-performance': 'true'
          }
      ]
    : []

/**
 * Модуль добавляет hreflang и для кода локали (en), и для языка (en-US).
 * Для сайта без региональных вариантов оставляем только generic en/ru.
 */
const localeLinks = computed(() => {
    const links = localeHead.value.link
    const hasGenericLanguage = (href: string): boolean =>
        links.some(link => 'hreflang' in link && link.href === href && link.hreflang !== 'x-default' && !link.hreflang.includes('-'))

    return links
        .filter(link => {
            if (!('hreflang' in link) || link.hreflang === 'x-default') return true
            return !link.hreflang.includes('-') || !hasGenericLanguage(link.href)
        })
        .map(link => {
            if (!('href' in link) || link.href !== SITE_URL) return link

            return { ...link, href: `${SITE_URL}/` }
        })
})

useSeoMeta({
    title: () => t('seo.siteTitle'),
    description: () => t('seo.siteDescription'),
    ogTitle: () => t('seo.siteTitle'),
    ogDescription: () => t('seo.siteDescription'),
    ogImage: SITE_OG_IMAGE_URL,
    ogImageAlt: () => t('seo.ogImageAlt'),
    ogUrl: () => `${SITE_URL}${route.path}`
})

useHead(() => ({
    htmlAttrs: localeHead.value.htmlAttrs,
    link: localeLinks.value,
    meta: localeHead.value.meta,
    script: [
        ...analyticsScript,
        {
            type: 'application/ld+json' as const,
            innerHTML: JSON.stringify(
                buildSiteJsonLd({
                    locale: appLocale.value,
                    description: t('seo.siteDescription'),
                    jobTitle: t('seo.jobTitle')
                })
            )
        }
    ]
}))
</script>

<style scoped>
.app-wrapper {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 100vh;
}

.app-content {
    flex: 1;
}
</style>
