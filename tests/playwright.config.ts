import { defineConfig, devices } from '@playwright/test'
import { hashAdminPassword } from '../server/utils/admin/password'
import {
    TEST_ADMIN_PASSWORD,
    TEST_ADMIN_PASSWORD_SALT,
    TEST_ADMIN_SESSION_SECRET
} from './helpers/adminCredentials'

const PORT = Number(process.env.E2E_PORT ?? 4173)
const BASE_URL = `http://127.0.0.1:${PORT}`

/** Переменные родительского процесса без `undefined`, чтобы сервер получил доступы к БД */
const inheritedEnv = Object.fromEntries(
    Object.entries(process.env).filter(([, value]) => value !== undefined)
) as Record<string, string>

export default defineConfig({
    testDir: './e2e',
    outputDir: '../test-results',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 2 : 0,
    reporter: [['list'], ['html', { open: 'never', outputFolder: '../playwright-report' }]],
    use: {
        baseURL: BASE_URL,
        trace: 'on-first-retry'
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: {
        command: 'node --env-file-if-exists=.env .output/server/index.mjs',
        cwd: '..',
        url: BASE_URL,
        env: {
            ...inheritedEnv,
            NITRO_PORT: String(PORT),
            NUXT_ADMIN_PASSWORD_HASH: hashAdminPassword(TEST_ADMIN_PASSWORD, TEST_ADMIN_PASSWORD_SALT),
            NUXT_ADMIN_SESSION_SECRET: TEST_ADMIN_SESSION_SECRET,
            NUXT_PUBLIC_UMAMI_WEBSITE_ID: ''
        },
        reuseExistingServer: !process.env.CI,
        timeout: 120_000
    }
})
