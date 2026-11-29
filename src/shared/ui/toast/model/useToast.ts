import { readonly, ref, type Ref } from 'vue'

export type ToastTone = 'success' | 'error'

export type ToastItem = {
    id: number
    title: string
    description?: string
    tone: ToastTone
}

export type ToastOptions = {
    title: string
    description?: string
    tone?: ToastTone
}

/** Сколько живёт сообщение, если его не закрыли вручную */
export const TOAST_TTL_MS = 5000

const toasts: Ref<ToastItem[]> = ref([])
const timers = new Map<number, ReturnType<typeof setTimeout>>()
let nextId = 1

/** Убирает сообщение и его таймер */
export const dismissToast = (id: number): void => {
    toasts.value = toasts.value.filter(toast => toast.id !== id)

    const timer = timers.get(id)

    if (timer) {
        clearTimeout(timer)
        timers.delete(id)
    }
}

/** Показывает сообщение и возвращает его id */
export const showToast = (options: ToastOptions): number => {
    const id = nextId
    nextId += 1

    toasts.value = [
        ...toasts.value,
        { id, title: options.title, description: options.description, tone: options.tone ?? 'success' }
    ]

    timers.set(
        id,
        setTimeout(() => dismissToast(id), TOAST_TTL_MS)
    )

    return id
}

export const useToast = () => ({
    toasts: readonly(toasts),
    showToast,
    dismissToast
})
