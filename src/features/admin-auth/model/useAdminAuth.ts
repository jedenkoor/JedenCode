import { ref, type Ref } from 'vue'
import { $fetch, navigateTo } from '#imports'

export type AdminLoginState =
    | 'idle'
    | 'sending'
    | 'emptyPassword'
    | 'invalidPassword'
    | 'rateLimited'
    | 'unavailable'
    | 'failed'

type ErrorStatus = {
    statusCode?: number
    status?: number
}

const ADMIN_LOGIN_URL = '/api/admin/login'
const ADMIN_LOGOUT_URL = '/api/admin/logout'
const ADMIN_PANEL_URL = '/admin'
const ADMIN_LOGIN_PAGE_URL = '/admin/login'

const readStatus = (error: unknown): number | undefined => {
    const candidate = error as ErrorStatus

    return candidate?.statusCode ?? candidate?.status
}

const mapLoginError = (error: unknown): AdminLoginState => {
    const status = readStatus(error)

    if (status === 401) return 'invalidPassword'
    if (status === 429) return 'rateLimited'
    if (status === 503) return 'unavailable'

    return 'failed'
}

/** Вход и выход администратора: состояние формы и переходы между экранами */
export function useAdminAuth() {
    const state: Ref<AdminLoginState> = ref<AdminLoginState>('idle')
    const password = ref<string>('')

    const login = async (): Promise<void> => {
        if (!password.value) {
            state.value = 'emptyPassword'

            return
        }

        state.value = 'sending'

        try {
            await $fetch(ADMIN_LOGIN_URL, { method: 'POST', body: { password: password.value } })

            password.value = ''
            state.value = 'idle'

            await navigateTo(ADMIN_PANEL_URL)
        } catch (error) {
            state.value = mapLoginError(error)
        }
    }

    const logout = async (): Promise<void> => {
        await $fetch(ADMIN_LOGOUT_URL, { method: 'POST' }).catch(() => undefined)

        await navigateTo(ADMIN_LOGIN_PAGE_URL)
    }

    return { state, password, login, logout }
}
