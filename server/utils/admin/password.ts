import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

/** Формат хеша: `scrypt$<соль hex>$<хеш hex>` */
const HASH_PREFIX = 'scrypt'
const SALT_LENGTH_BYTES = 16
const KEY_LENGTH_BYTES = 64

const checkIsHex = (value: string, length: number): boolean =>
    value.length === length && /^[0-9a-f]+$/.test(value)

/** Проверяет, что строка похожа на хеш нужного формата, не вычисляя его */
export const checkIsAdminPasswordHashFormat = (value: string): boolean => {
    const [prefix, salt, hash, ...rest] = value.split('$')

    return (
        rest.length === 0 &&
        prefix === HASH_PREFIX &&
        checkIsHex(salt ?? '', SALT_LENGTH_BYTES * 2) &&
        checkIsHex(hash ?? '', KEY_LENGTH_BYTES * 2)
    )
}

/**
 * Считает хеш пароля. Соль можно передать явно — это нужно тестам,
 * в обычной работе она всегда случайная.
 */
export const hashAdminPassword = (
    password: string,
    salt: Buffer = randomBytes(SALT_LENGTH_BYTES)
): string => {
    const derived = scryptSync(password, salt, KEY_LENGTH_BYTES)

    return `${HASH_PREFIX}$${salt.toString('hex')}$${derived.toString('hex')}`
}

/** Сравнивает пароль с хешем за постоянное время */
export const checkIsAdminPassword = (password: string, storedHash: string): boolean => {
    if (!password || !checkIsAdminPasswordHashFormat(storedHash)) return false

    const [, saltHex, hashHex] = storedHash.split('$')
    const expected = Buffer.from(hashHex!, 'hex')
    const actual = scryptSync(password, Buffer.from(saltHex!, 'hex'), expected.length)

    return timingSafeEqual(actual, expected)
}
