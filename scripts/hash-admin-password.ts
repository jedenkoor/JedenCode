import { randomBytes } from 'node:crypto'
import { hashAdminPassword } from '../server/utils/admin/password.ts'

/**
 * Генерация хеша пароля для `NUXT_ADMIN_PASSWORD_HASH`.
 *
 *   node scripts/hash-admin-password.ts              → случайный пароль + хеш
 *   'мой пароль' | node scripts/hash-admin-password.ts → хеш своего пароля
 */

const PASSWORD_ALPHABET = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const GENERATED_PASSWORD_LENGTH = 24

const generatePassword = (): string => {
    const bytes = randomBytes(GENERATED_PASSWORD_LENGTH)

    return Array.from(bytes, byte => PASSWORD_ALPHABET[byte % PASSWORD_ALPHABET.length]).join('')
}

const readStdin = async (): Promise<string> => {
    const chunks: Buffer[] = []

    for await (const chunk of process.stdin) chunks.push(chunk as Buffer)

    return Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/, '')
}

const isPiped = !process.stdin.isTTY

if (isPiped) {
    const password = await readStdin()

    if (!password) {
        console.error('Не передан пароль в stdin')
        process.exit(1)
    }

    console.log(`NUXT_ADMIN_PASSWORD_HASH=${hashAdminPassword(password)}`)
} else {
    const password = generatePassword()

    console.log(`Пароль: ${password}`)
    console.log('Сохраните пароль в менеджере, в файлах он не нужен.')
    console.log(`NUXT_ADMIN_PASSWORD_HASH=${hashAdminPassword(password)}`)
}
