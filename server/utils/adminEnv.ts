import type { SessionConfig } from 'h3'
import { useRuntimeConfig } from '#imports'
import { checkIsAdminPasswordHashFormat } from './adminPassword'
import { ADMIN_SESSION_SECRET_MIN_LENGTH, buildAdminSessionConfig } from './adminSessionConfig'

/** Конфиг сессии из runtime config; `secure` включён везде, кроме локальной разработки */
export const getAdminSessionConfig = (): SessionConfig => {
    const config = useRuntimeConfig()

    return buildAdminSessionConfig(config.adminSessionSecret, !import.meta.dev)
}

export const getAdminPasswordHash = (): string => useRuntimeConfig().adminPasswordHash

/** Хеш пароля и секрет сессии заданы и годятся по формату */
export const checkIsAdminAuthConfigured = (): boolean => {
    const config = useRuntimeConfig()

    return (
        checkIsAdminPasswordHashFormat(config.adminPasswordHash) &&
        config.adminSessionSecret.length >= ADMIN_SESSION_SECRET_MIN_LENGTH
    )
}
