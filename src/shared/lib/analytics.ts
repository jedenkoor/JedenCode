export const ANALYTICS_EVENTS = {
    cvDownload: 'cv-download',
    contactClick: 'contact-click',
    projectDemo: 'project-demo',
    projectRepo: 'project-repo',
    languageChange: 'language-change',
    webVitals: 'web-vitals'
} as const

type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS]
type AnalyticsData = Record<string, string | number | boolean>

type UmamiTracker = {
    track: (event: string, data?: AnalyticsData) => void
}

type PendingEvent = {
    event: AnalyticsEvent
    data?: AnalyticsData
}

declare global {
    interface Window {
        umami?: UmamiTracker
    }
}

const FLUSH_INTERVAL_MS = 200
const MAX_FLUSH_ATTEMPTS = 50
const MAX_PENDING_EVENTS = 50

const pendingEvents: PendingEvent[] = []
let flushAttempts = 0
let flushTimer: ReturnType<typeof setInterval> | undefined

const checkHasAnalyticsScript = (): boolean =>
    typeof document !== 'undefined' && Boolean(document.querySelector('script[data-website-id]'))

const flushPendingEvents = (): void => {
    if (!window.umami) return

    while (pendingEvents.length) {
        const pending = pendingEvents.shift()

        if (pending) window.umami.track(pending.event, pending.data)
    }

    if (flushTimer) {
        clearInterval(flushTimer)
        flushTimer = undefined
    }
}

const scheduleFlush = (): void => {
    if (flushTimer) return

    flushAttempts = 0
    flushTimer = setInterval(() => {
        flushAttempts += 1

        if (window.umami) {
            flushPendingEvents()

            return
        }

        if (flushAttempts >= MAX_FLUSH_ATTEMPTS) {
            clearInterval(flushTimer)
            flushTimer = undefined
            pendingEvents.length = 0
        }
    }, FLUSH_INTERVAL_MS)
}

/** Отправляет событие, если Umami уже загружен; ранние события ждут скрипт */
export const trackAnalyticsEvent = (event: AnalyticsEvent, data?: AnalyticsData): void => {
    if (typeof window === 'undefined') return

    if (window.umami) {
        window.umami.track(event, data)

        return
    }

    if (!checkHasAnalyticsScript()) return

    pendingEvents.push({ event, data })

    if (pendingEvents.length > MAX_PENDING_EVENTS) pendingEvents.shift()

    scheduleFlush()
}
