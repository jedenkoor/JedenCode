import type { Metric } from 'web-vitals'
import { defineNuxtPlugin, useRuntimeConfig } from '#imports'
import { ANALYTICS_EVENTS, trackAnalyticsEvent } from '@/shared/lib/analytics'

/** Реальные LCP/INP/CLS в Umami; только production и только при настроенной аналитике */
export default defineNuxtPlugin(() => {
    const config = useRuntimeConfig()

    if (import.meta.dev || !config.public.umamiWebsiteId) return

    const reportMetric = (metric: Metric): void => {
        trackAnalyticsEvent(ANALYTICS_EVENTS.webVitals, {
            metric: metric.name,
            value: Math.round(metric.value * 1000) / 1000,
            rating: metric.rating,
            navigationType: metric.navigationType
        })
    }

    void import('web-vitals').then(({ onCLS, onINP, onLCP }) => {
        onCLS(reportMetric)
        onINP(reportMetric)
        onLCP(reportMetric)
    })
})
