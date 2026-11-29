import { describe, expect, it } from 'vitest'
import {
    checkIsAdminPassword,
    checkIsAdminPasswordHashFormat,
    hashAdminPassword
} from '../../../server/utils/admin/password'

const SALT = Buffer.from('00112233445566778899aabbccddeeff', 'hex')
const PASSWORD = 'корректный-пароль-админа'

describe('hashAdminPassword', () => {
    it('возвращает хеш в формате scrypt$соль$хеш', () => {
        expect(hashAdminPassword(PASSWORD, SALT)).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/)
    })

    it('детерминирован при одинаковой соли', () => {
        expect(hashAdminPassword(PASSWORD, SALT)).toBe(hashAdminPassword(PASSWORD, SALT))
    })

    it('различается при разных солях', () => {
        expect(hashAdminPassword(PASSWORD, SALT)).not.toBe(hashAdminPassword(PASSWORD))
    })

    it('не содержит исходный пароль', () => {
        expect(hashAdminPassword(PASSWORD, SALT)).not.toContain(PASSWORD)
    })

    it('принимает пароль с пробелами и юникодом', () => {
        expect(checkIsAdminPassword('  пароль с пробелами  ', hashAdminPassword('  пароль с пробелами  ', SALT))).toBe(
            true
        )
    })
})

describe('checkIsAdminPasswordHashFormat', () => {
    it('принимает хеш своего формата', () => {
        expect(checkIsAdminPasswordHashFormat(hashAdminPassword(PASSWORD, SALT))).toBe(true)
    })

    it('отклоняет мусор и чужие форматы', () => {
        expect(checkIsAdminPasswordHashFormat('')).toBe(false)
        expect(checkIsAdminPasswordHashFormat('plain-password')).toBe(false)
        expect(checkIsAdminPasswordHashFormat('bcrypt$abc$def')).toBe(false)
        expect(checkIsAdminPasswordHashFormat(`scrypt$${'0'.repeat(32)}`)).toBe(false)
        expect(checkIsAdminPasswordHashFormat(`scrypt$${'0'.repeat(32)}$${'0'.repeat(64)}`)).toBe(false)
        expect(checkIsAdminPasswordHashFormat(`scrypt$${'z'.repeat(32)}$${'0'.repeat(128)}`)).toBe(false)
        expect(checkIsAdminPasswordHashFormat(`scrypt$${'0'.repeat(32)}$${'0'.repeat(128)}$extra`)).toBe(false)
    })
})

describe('checkIsAdminPassword', () => {
    it('подтверждает верный пароль', () => {
        expect(checkIsAdminPassword(PASSWORD, hashAdminPassword(PASSWORD, SALT))).toBe(true)
    })

    it('отклоняет неверный пароль', () => {
        expect(checkIsAdminPassword('другой пароль', hashAdminPassword(PASSWORD, SALT))).toBe(false)
    })

    it('отклоняет пустой пароль', () => {
        expect(checkIsAdminPassword('', hashAdminPassword(PASSWORD, SALT))).toBe(false)
    })

    it('не падает на битом хеше', () => {
        expect(checkIsAdminPassword(PASSWORD, '')).toBe(false)
        expect(checkIsAdminPassword(PASSWORD, 'scrypt$abc$def')).toBe(false)
    })
})
