/** Окно, в котором считаются неудачные попытки входа */
export const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000

/** Сколько неудачных попыток с одного IP допускается за окно */
export const ADMIN_LOGIN_MAX_ATTEMPTS = 5

/** Предохранитель от роста карты при массовых попытках с разных IP */
const MAX_TRACKED_KEYS = 1000

type AttemptsState = {
    count: number
    firstAttemptAt: number
}

const attempts = new Map<string, AttemptsState>()

const readKey = (ip: string | null): string => ip ?? 'unknown'

const checkIsExpired = (state: AttemptsState, now: number): boolean =>
    now - state.firstAttemptAt >= ADMIN_LOGIN_WINDOW_MS

const pruneExpired = (now: number): void => {
    if (attempts.size < MAX_TRACKED_KEYS) return

    for (const [key, state] of attempts) {
        if (checkIsExpired(state, now)) attempts.delete(key)
    }
}

/** Исчерпан ли лимит попыток для этого IP */
export const checkIsLoginBlocked = (ip: string | null, now: number = Date.now()): boolean => {
    const key = readKey(ip)
    const state = attempts.get(key)

    if (!state) return false
    if (checkIsExpired(state, now)) {
        attempts.delete(key)

        return false
    }

    return state.count >= ADMIN_LOGIN_MAX_ATTEMPTS
}

/** Учитывает неудачную попытку входа */
export const registerLoginFailure = (ip: string | null, now: number = Date.now()): void => {
    pruneExpired(now)

    const key = readKey(ip)
    const state = attempts.get(key)

    if (!state || checkIsExpired(state, now)) {
        attempts.set(key, { count: 1, firstAttemptAt: now })

        return
    }

    state.count += 1
}

/** Сбрасывает счётчик после успешного входа */
export const resetLoginAttempts = (ip: string | null): void => {
    attempts.delete(readKey(ip))
}
