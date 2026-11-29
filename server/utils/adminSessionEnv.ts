import type { SessionConfig } from 'h3'
import { useRuntimeConfig } from '#imports'
import { buildAdminSessionConfig } from './adminSessionConfig'

/** Конфиг сессии из runtime config; `secure` включён везде, кроме локальной разработки */
export const getAdminSessionConfig = (): SessionConfig => {
    const config = useRuntimeConfig()

    return buildAdminSessionConfig(config.adminSessionSecret, !import.meta.dev)
}
