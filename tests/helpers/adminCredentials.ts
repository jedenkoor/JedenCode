/**
 * Тестовые данные админки для e2e.
 * Это не боевые значения: они нужны только чтобы поднять сервер с рабочим входом.
 */
export const TEST_ADMIN_PASSWORD = 'admin-test-password'

/** Фиксированная соль делает хеш детерминированным между запусками */
export const TEST_ADMIN_PASSWORD_SALT = Buffer.alloc(16, 7)

export const TEST_ADMIN_SESSION_SECRET = 'e2e-admin-session-secret-0123456789'
