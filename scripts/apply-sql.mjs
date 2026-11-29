import { readFileSync } from 'node:fs'
import { createConnection } from 'mysql2/promise'

// Локально доступы лежат в .env; в CI переменные приходят из окружения.
try {
    process.loadEnvFile('.env')
} catch {
    // .env отсутствует — это нормально
}

const files = process.argv.slice(2)

if (!files.length) {
    console.error('Usage: node scripts/apply-sql.mjs <file.sql> [file.sql...]')
    process.exit(1)
}

const required = ['NUXT_DB_HOST', 'NUXT_DB_NAME', 'NUXT_DB_USER', 'NUXT_DB_PASSWORD']
const missing = required.filter(name => !process.env[name])

if (missing.length) {
    console.error(`Missing ${missing.join(', ')}`)
    process.exit(1)
}

const connection = await createConnection({
    host: process.env.NUXT_DB_HOST,
    port: Number(process.env.NUXT_DB_PORT ?? 3306),
    user: process.env.NUXT_DB_USER,
    password: process.env.NUXT_DB_PASSWORD,
    database: process.env.NUXT_DB_NAME,
    multipleStatements: true
})

try {
    for (const file of files) {
        // BOM ломает SQL-парсер MariaDB, поэтому срезаем его перед отправкой
        const sql = readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
        await connection.query(sql)
        console.log(`applied ${file}`)
    }
} finally {
    await connection.end()
}
