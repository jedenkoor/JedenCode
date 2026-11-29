import { nextTick, readonly, ref } from 'vue'
import {
    THEME_COLOR_DARK,
    THEME_DARK_VALUE,
    THEME_LIGHT_CLASS,
    THEME_LIGHT_VALUE,
    THEME_STORAGE_KEY
} from '@/shared/constants'

// Состояние общее для всех вызовов composable: тема одна на документ.
const isLightTheme = ref<boolean>(false)
let isThemeSynced = false
let restoreIcon: (() => void) | undefined

type ViewTransitionDocument = Document & {
    startViewTransition?: (callback: () => Promise<void>) => { finished: Promise<void> }
}

const getThemeColor = (): string => {
    if (typeof window === 'undefined') return THEME_COLOR_DARK
    const mainBg = getComputedStyle(document.documentElement).getPropertyValue('--main-bg').trim()
    return mainBg || THEME_COLOR_DARK
}

const applyTheme = (isLight: boolean): void => {
    document.documentElement.classList.toggle(THEME_LIGHT_CLASS, isLight)
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', getThemeColor())
}

const checkIsReducedMotion = (): boolean =>
    import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Переменные, которыми задаётся геометрия и ховер значка темы. */
const THEME_ICON_VARS = [
    '--toggle-icon-rotate',
    '--toggle-moon-transform',
    '--toggle-ray-offset',
    '--toggle-ray-hover',
    '--toggle-ray-height'
] as const

/**
 * Замораживает геометрию солнца/луны на время снимка View Transition:
 * переменные фиксируются на кнопке, поэтому в кадр «после» попадает старый значок.
 * Возвращает функцию, которая снимает заморозку и запускает перетекание.
 */
const freezeThemeIcon = (): (() => void) => {
    const toggle = document.querySelector<HTMLElement>('.theme-toggle')
    if (!toggle) return () => {}

    const styles = getComputedStyle(toggle)
    const saved = THEME_ICON_VARS.map(name => ({ name, value: styles.getPropertyValue(name).trim() }))

    for (const { name, value } of saved) {
        if (value) toggle.style.setProperty(name, value)
    }

    return () => {
        for (const { name } of saved) toggle.style.removeProperty(name)
    }
}

/**
 * Тема сайта: начальное значение уже выставлено инлайн-скриптом в <head>
 * (см. app/config/theme.ts), здесь оно только читается из DOM.
 */
export function useTheme() {
    // import.meta.client: на сервере document отсутствует
    if (import.meta.client && !isThemeSynced) {
        isThemeSynced = true
        isLightTheme.value = document.documentElement.classList.contains(THEME_LIGHT_CLASS)
        // Синхронизирует theme-color с фактической темой: инлайн-скрипт её только применяет
        applyTheme(isLightTheme.value)
    }

    const toggleTheme = (): void => {
        const nextTheme = !isLightTheme.value

        const apply = async (): Promise<void> => {
            isLightTheme.value = nextTheme
            applyTheme(nextTheme)
            await nextTick()
            localStorage.setItem(THEME_STORAGE_KEY, nextTheme ? THEME_LIGHT_VALUE : THEME_DARK_VALUE)
        }

        const startViewTransition = (document as ViewTransitionDocument).startViewTransition

        // Фолбэк для старых браузеров и режима уменьшенной анимации
        if (!startViewTransition || checkIsReducedMotion()) {
            void apply()
            return
        }

        // Предыдущая заморозка могла остаться после очень быстрого клика
        restoreIcon?.()
        const restore = freezeThemeIcon()
        restoreIcon = restore

        let transition: { finished: Promise<void> } | undefined

        try {
            transition = startViewTransition.call(document, apply)
        } catch {
            restore()
            restoreIcon = undefined
            void apply()
            return
        }

        if (!transition) {
            restore()
            restoreIcon = undefined
            void apply()
            return
        }

        const restoreAfterTransition = (): void => {
            if (restoreIcon !== restore) return
            restoreIcon = undefined
            restore()
        }

        void transition.finished.then(restoreAfterTransition, restoreAfterTransition)
    }

    return { isLightTheme: readonly(isLightTheme), toggleTheme }
}
