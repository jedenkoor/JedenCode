import { describe, expect, it } from 'vitest'
import {
    ADMIN_LOGIN_PAGE_PATH,
    checkIsAdminApiPath,
    checkIsAdminPagePath,
    checkIsPublicAdminPath,
    stripLocalePrefix
} from '../../../server/utils/admin/guardPaths'

describe('stripLocalePrefix', () => {
    it('убирает префикс языка', () => {
        expect(stripLocalePrefix('/ru/admin')).toBe('/admin')
        expect(stripLocalePrefix('/ru/admin/login')).toBe('/admin/login')
        expect(stripLocalePrefix('/ru')).toBe('/')
    })

    it('не трогает пути без префикса', () => {
        expect(stripLocalePrefix('/admin')).toBe('/admin')
        expect(stripLocalePrefix('/projects')).toBe('/projects')
        expect(stripLocalePrefix('/api/admin/session')).toBe('/api/admin/session')
    })

    it('не путает похожие сегменты', () => {
        expect(stripLocalePrefix('/rule')).toBe('/rule')
        expect(stripLocalePrefix('/rux/admin')).toBe('/rux/admin')
    })
})

describe('checkIsAdminPagePath', () => {
    it('распознаёт страницы админки', () => {
        expect(checkIsAdminPagePath('/admin')).toBe(true)
        expect(checkIsAdminPagePath('/admin/login')).toBe(true)
        expect(checkIsAdminPagePath('/admin/projects/12')).toBe(true)
    })

    it('не задевает публичные страницы и похожие пути', () => {
        expect(checkIsAdminPagePath('/')).toBe(false)
        expect(checkIsAdminPagePath('/projects')).toBe(false)
        expect(checkIsAdminPagePath('/administrator')).toBe(false)
        expect(checkIsAdminPagePath('/api/admin/session')).toBe(false)
    })
})

describe('checkIsAdminApiPath', () => {
    it('распознаёт админский API', () => {
        expect(checkIsAdminApiPath('/api/admin')).toBe(true)
        expect(checkIsAdminApiPath('/api/admin/login')).toBe(true)
        expect(checkIsAdminApiPath('/api/admin/projects')).toBe(true)
    })

    it('не задевает публичный API и похожие пути', () => {
        expect(checkIsAdminApiPath('/api/projects')).toBe(false)
        expect(checkIsAdminApiPath('/api/administrator')).toBe(false)
        expect(checkIsAdminApiPath('/admin')).toBe(false)
    })
})

describe('checkIsPublicAdminPath', () => {
    it('пропускает вход, состояние сессии и выход', () => {
        expect(checkIsPublicAdminPath(ADMIN_LOGIN_PAGE_PATH)).toBe(true)
        expect(checkIsPublicAdminPath('/api/admin/login')).toBe(true)
        expect(checkIsPublicAdminPath('/api/admin/session')).toBe(true)
        expect(checkIsPublicAdminPath('/api/admin/logout')).toBe(true)
    })

    it('не пропускает остальные страницы и методы API', () => {
        expect(checkIsPublicAdminPath('/admin')).toBe(false)
        expect(checkIsPublicAdminPath('/admin/projects')).toBe(false)
        expect(checkIsPublicAdminPath('/api/admin/projects')).toBe(false)
    })
})
