export const ANALYTICS_EVENTS = {
    cvDownload: 'cv-download',
    contactClick: 'contact-click',
    projectDemo: 'project-demo',
    projectRepo: 'project-repo',
    languageChange: 'language-change'
} as const

type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS]
type AnalyticsData = Record<string, string | number | boolean>

type UmamiTracker = {
    track: (event: string, data?: AnalyticsData) => void
}

declare global {
    interface Window {
        umami?: UmamiTracker
    }
}

/** Отправляет событие, если Umami уже загружен; в SSR и без скрипта — no-op */
export const trackAnalyticsEvent = (event: AnalyticsEvent, data?: AnalyticsData): void => {
    if (typeof window === 'undefined') return

    window.umami?.track(event, data)
}
